using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using TodoBackend.Api.BackgroundServices;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Push;
using Xunit;

namespace TodoBackend.Tests;

public sealed class ReminderTests : IAsyncLifetime
{
    private readonly ControlledClock clock = new();
    private readonly FakeSender sender = new();
    private WebApplicationFactory<Program> factory = null!;
    private AsyncServiceScope scope;
    private TodoDbContext database = null!;
    private ReminderProcessor processor = null!;
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    public ValueTask InitializeAsync()
    {
        factory = new ApiFactory().WithWebHostBuilder(builder => builder.ConfigureServices(services =>
        {
            services.RemoveAll<TimeProvider>();
            services.RemoveAll<IPushSender>();
            services.AddSingleton<TimeProvider>(clock);
            services.AddSingleton<IPushSender>(sender);
        }));
        scope = factory.Services.CreateAsyncScope();
        database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        processor = scope.ServiceProvider.GetRequiredService<ReminderProcessor>();
        return ValueTask.CompletedTask;
    }

    public async ValueTask DisposeAsync()
    {
        await scope.DisposeAsync();
        await factory.DisposeAsync();
    }

    [Fact]
    public async Task DueReminderSendsOnceAndFutureReminderWaits()
    {
        await Seed();
        database.Todos.Add(new TodoItem
        {
            Title = "Future", Username = "owner", ReminderAt = clock.GetLocalNow().DateTime.AddHours(1),
            ReminderStatus = ReminderStatus.Pending
        });
        await database.SaveChangesAsync(Cancellation);
        await processor.Process(Cancellation);
        await processor.Process(Cancellation);
        Assert.Equal(1, sender.Calls);
        database.ChangeTracker.Clear();
        var rows = await database.Todos.OrderBy(todo => todo.Id).ToListAsync(Cancellation);
        Assert.Equal(ReminderStatus.Sent, rows[0].ReminderStatus);
        Assert.Equal(ReminderStatus.Pending, rows[1].ReminderStatus);
        Assert.Contains("reminder-", sender.LastPayload);
        using var payload = System.Text.Json.JsonDocument.Parse(sender.LastPayload);
        Assert.False(payload.RootElement.TryGetProperty("title", out _));
        Assert.False(payload.RootElement.TryGetProperty("body", out _));
    }

    [Theory]
    [InlineData(false, true)]
    [InlineData(true, false)]
    public async Task MissingUserOrSubscriptionDoesNotMarkSent(bool hasUser, bool hasSubscription)
    {
        await Seed(hasUser, hasSubscription);
        await processor.Process(Cancellation);
        Assert.Equal(0, sender.Calls);
        database.ChangeTracker.Clear();
        Assert.Equal(ReminderStatus.Pending, (await database.Todos.SingleAsync(Cancellation)).ReminderStatus);
    }

    [Fact]
    public async Task FailedDeliveryRetriesWithBackoffAndStopsAfterThreeAttempts()
    {
        await Seed();
        sender.Outcome = PushOutcome.Retry;
        await processor.Process(Cancellation);
        await processor.Process(Cancellation);
        Assert.Equal(1, sender.Calls);
        clock.Advance();
        await processor.Process(Cancellation);
        clock.Advance();
        await processor.Process(Cancellation);
        clock.Advance();
        await processor.Process(Cancellation);
        Assert.Equal(3, sender.Calls);
        database.ChangeTracker.Clear();
        var todo = await database.Todos.SingleAsync(Cancellation);
        Assert.Equal(ReminderStatus.Failed, todo.ReminderStatus);
        Assert.Equal(3, todo.ReminderAttempts);
    }

    [Fact]
    public async Task ExpiredSubscriptionsAreRemovedWithoutReportingSuccess()
    {
        await Seed();
        sender.Outcome = PushOutcome.Expired;
        await processor.Process(Cancellation);
        database.ChangeTracker.Clear();
        Assert.Empty(await database.PushSubscriptions.ToListAsync(Cancellation));
        Assert.Equal(ReminderStatus.Pending, (await database.Todos.SingleAsync(Cancellation)).ReminderStatus);
    }

    [Fact]
    public async Task ExpiryFromAnInFlightSendDoesNotRemoveRotatedKeys()
    {
        await Seed();
        var original = await database.PushSubscriptions.AsNoTracking().SingleAsync(Cancellation);
        var keys = new SubscriptionKeys("replacement-public-key", "replacement-auth-key");
        sender.Outcome = PushOutcome.Expired;
        sender.OnSend = async () =>
        {
            await using var rotationScope = factory.Services.CreateAsyncScope();
            var subscriptions = rotationScope.ServiceProvider.GetRequiredService<SubscriptionService>();
            await subscriptions.Save(original.UserId, new SubscriptionRequest(original.Endpoint, keys), Cancellation);
        };

        await processor.Process(Cancellation);

        var replacement = await database.PushSubscriptions.AsNoTracking().SingleAsync(Cancellation);
        Assert.Equal(original.Id, replacement.Id);
        Assert.Equal(keys, new SubscriptionKeys(replacement.P256dhKey, replacement.AuthKey));

        sender.OnSend = null;
        sender.Outcome = PushOutcome.Sent;
        clock.Advance();
        await processor.Process(Cancellation);
        Assert.Equal(keys, sender.LastKeys);
    }

    [Fact]
    public async Task ConcurrentScansDoNotDuplicateDelivery()
    {
        await Seed();
        await Task.WhenAll(processor.Process(Cancellation), processor.Process(Cancellation));
        Assert.Equal(1, sender.Calls);
    }

    [Fact]
    public async Task EditingReminderDuringDeliveryPreventsStaleCompletion()
    {
        await Seed();
        sender.OnSend = async () =>
        {
            await using var editScope = factory.Services.CreateAsyncScope();
            var editor = editScope.ServiceProvider.GetRequiredService<TodoDbContext>();
            await editor.Todos.ExecuteUpdateAsync(update => update
                .SetProperty(todo => todo.ReminderVersion, "replacement")
                .SetProperty(todo => todo.ReminderAt, clock.GetLocalNow().DateTime.AddHours(1)), Cancellation);
        };
        await processor.Process(Cancellation);
        database.ChangeTracker.Clear();
        var todo = await database.Todos.SingleAsync(Cancellation);
        Assert.Equal("replacement", todo.ReminderVersion);
        Assert.Equal(ReminderStatus.Pending, todo.ReminderStatus);
        Assert.Equal(0, todo.ReminderAttempts);
    }

    [Fact]
    public async Task NetworkFailureIsRetriedAndCancellationReleasesTheGate()
    {
        await Seed();
        sender.OnSend = () => throw new HttpRequestException("synthetic-network-failure");
        await processor.Process(Cancellation);
        database.ChangeTracker.Clear();
        Assert.Equal(ReminderStatus.Pending, (await database.Todos.SingleAsync(Cancellation)).ReminderStatus);
        using var cancelled = new CancellationTokenSource();
        cancelled.Cancel();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => processor.Process(cancelled.Token));
        sender.OnSend = null;
        clock.Advance();
        await processor.Process(Cancellation);
        Assert.Equal(2, sender.Calls);
    }

    private async Task Seed(bool hasUser = true, bool hasSubscription = true)
    {
        if (hasUser)
        {
            var user = new AppUser { Username = "owner", Status = "ACTIVE", Role = "USER" };
            database.Users.Add(user);
            if (hasSubscription)
            {
                database.PushSubscriptions.Add(new PushSubscription
                {
                    User = user, Endpoint = "https://fcm.googleapis.com/fcm/send/synthetic"
                });
            }
        }
        database.Todos.Add(new TodoItem
        {
            Title = "Due", Username = "owner", ReminderAt = clock.GetLocalNow().DateTime.AddMinutes(-1),
            ReminderStatus = ReminderStatus.Pending
        });
        await database.SaveChangesAsync(Cancellation);
    }

    private sealed class ControlledClock : TimeProvider
    {
        private DateTimeOffset now = new(2026, 12, 9, 10, 0, 0, TimeSpan.Zero);
        public override DateTimeOffset GetUtcNow() => now;
        public void Advance() => now = now.AddMinutes(3);
    }

    private sealed class FakeSender : IPushSender
    {
        public PushOutcome Outcome { get; set; } = PushOutcome.Sent;
        public int Calls { get; private set; }
        public string LastPayload { get; private set; } = "";
        public SubscriptionKeys? LastKeys { get; private set; }
        public Func<Task>? OnSend { get; set; }

        public async Task<PushOutcome> Send(PushSubscription subscription, string payload, CancellationToken cancellationToken)
        {
            Calls++;
            LastPayload = payload;
            LastKeys = new SubscriptionKeys(subscription.P256dhKey, subscription.AuthKey);
            if (OnSend is not null)
            {
                await OnSend();
            }
            return Outcome;
        }
    }
}
