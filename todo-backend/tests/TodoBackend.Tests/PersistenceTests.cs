using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using Xunit;

namespace TodoBackend.Tests;

public sealed class PersistenceTests : IAsyncLifetime
{
    private readonly SqliteConnection connection = new("Data Source=:memory:;Foreign Keys=True");
    private TodoDbContext database = null!;
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await connection.OpenAsync(Cancellation);
        database = new TodoDbContext(new DbContextOptionsBuilder<TodoDbContext>()
            .UseSqlite(connection).Options);
        await database.Database.EnsureCreatedAsync(Cancellation);
    }

    public async ValueTask DisposeAsync()
    {
        if (database is not null)
        {
            await database.DisposeAsync();
        }

        await connection.DisposeAsync();
    }

    [Fact]
    public async Task CompleteGraphRoundTripsWithStoredEnumsAndLocalDates()
    {
        var date = new DateTime(2026, 12, 9, 10, 20, 30, DateTimeKind.Unspecified).AddTicks(1234567);
        var user = new AppUser
        {
            Id = 3_000_000_000,
            Username = "owner",
            Password = "synthetic-hash",
            Status = "ACTIVE",
            Role = "USER"
        };
        var todo = new TodoItem
        {
            Title = "Persisted task",
            Username = "owner",
            Completed = true,
            StartDate = date,
            EndDate = date.AddHours(1),
            ReminderAt = date.AddMinutes(30),
            ActivityType = "definite",
            SortIndex = 7,
            Priority = Priority.High,
            ReminderStatus = ReminderStatus.Pending,
            Tags = [new Tag { Name = "work" }]
        };
        var subscription = new PushSubscription
        {
            User = user,
            Endpoint = "https://example.invalid/push",
            P256dhKey = "synthetic-public-key",
            AuthKey = "synthetic-auth"
        };
        database.AddRange(user, todo, subscription);
        await database.SaveChangesAsync(Cancellation);
        Assert.True(todo.Id > 0);
        Assert.True(subscription.Id > 0);
        database.ChangeTracker.Clear();

        var saved = await database.Todos.Include(item => item.Tags).SingleAsync(Cancellation);
        Assert.Equal(todo.Id, saved.Id);
        Assert.Equal("Persisted task", saved.Title);
        Assert.Equal("owner", saved.Username);
        Assert.True(saved.Completed);
        Assert.Equal(date, saved.StartDate);
        Assert.Equal(DateTimeKind.Unspecified, saved.StartDate!.Value.Kind);
        Assert.Equal(date.AddHours(1), saved.EndDate);
        Assert.Equal(date.AddMinutes(30), saved.ReminderAt);
        Assert.Equal("definite", saved.ActivityType);
        Assert.Equal(7, saved.SortIndex);
        Assert.Equal(Priority.High, saved.Priority);
        Assert.Equal(ReminderStatus.Pending, saved.ReminderStatus);
        Assert.Equal("work", Assert.Single(saved.Tags).Name);

        var savedSubscription = await database.PushSubscriptions.Include(item => item.User).SingleAsync(Cancellation);
        Assert.Equal(user.Id, savedSubscription.UserId);
        Assert.Equal("synthetic-hash", savedSubscription.User.Password);
        Assert.Equal("ACTIVE", savedSubscription.User.Status);
        Assert.Equal("USER", savedSubscription.User.Role);
        Assert.Equal(subscription.Endpoint, savedSubscription.Endpoint);
        Assert.Equal(subscription.P256dhKey, savedSubscription.P256dhKey);
        Assert.Equal(subscription.AuthKey, savedSubscription.AuthKey);
        Assert.Equal("HIGH", await database.Database
            .SqlQueryRaw<string>("SELECT priority AS Value FROM todo").SingleAsync(Cancellation));
        Assert.Equal("PENDING", await database.Database
            .SqlQueryRaw<string>("SELECT reminder_status AS Value FROM todo").SingleAsync(Cancellation));

        var nextUser = new AppUser { Username = "next" };
        database.Users.Add(nextUser);
        await database.SaveChangesAsync(Cancellation);
        Assert.True(nextUser.Id > user.Id);
    }

    [Fact]
    public async Task NullableLegacyFieldsRoundTrip()
    {
        database.Todos.Add(new TodoItem { Title = "Legacy", Username = "owner" });
        database.Users.Add(new AppUser());
        await database.SaveChangesAsync(Cancellation);
        database.ChangeTracker.Clear();

        var saved = await database.Todos.Include(item => item.Tags).SingleAsync(Cancellation);
        Assert.False(saved.Completed);
        Assert.Null(saved.StartDate);
        Assert.Null(saved.EndDate);
        Assert.Null(saved.ReminderAt);
        Assert.Null(saved.ActivityType);
        Assert.Null(saved.ReminderStatus);
        Assert.Null(saved.SortIndex);
        Assert.Null(saved.Priority);
        Assert.Empty(saved.Tags);
        Assert.Null((await database.Users.SingleAsync(Cancellation)).Username);
    }

    [Fact]
    public async Task DuplicateTagNamesAreRejectedByDatabase()
    {
        database.Tags.AddRange(new Tag { Name = "work" }, new Tag { Name = "work" });

        await Assert.ThrowsAsync<DbUpdateException>(() => database.SaveChangesAsync(Cancellation));
    }

    [Fact]
    public async Task MissingRequiredTodoTitleIsRejectedByDatabase()
    {
        database.Todos.Add(new TodoItem { Title = null!, Username = "owner" });

        await Assert.ThrowsAsync<DbUpdateException>(() => database.SaveChangesAsync(Cancellation));
    }

    [Fact]
    public async Task OrphanSubscriptionIsRejectedByDatabase()
    {
        database.PushSubscriptions.Add(new PushSubscription { UserId = 999 });

        await Assert.ThrowsAsync<DbUpdateException>(() => database.SaveChangesAsync(Cancellation));
    }

    [Fact]
    public async Task UserWithSubscriptionCannotBeDeleted()
    {
        var user = new AppUser { Username = "owner" };
        database.PushSubscriptions.Add(new PushSubscription { User = user });
        await database.SaveChangesAsync(Cancellation);
        var id = user.Id;
        database.ChangeTracker.Clear();
        var savedUser = await database.Users.SingleAsync(item => item.Id == id, Cancellation);
        database.Users.Remove(savedUser);

        await Assert.ThrowsAsync<DbUpdateException>(() => database.SaveChangesAsync(Cancellation));
    }

    [Fact]
    public async Task RemovingTodoRemovesJoinRowsAndKeepsSharedTags()
    {
        var tag = new Tag { Name = "shared" };
        var first = new TodoItem { Title = "First", Username = "owner", Tags = [tag] };
        var second = new TodoItem { Title = "Second", Username = "owner", Tags = [tag] };
        database.Todos.AddRange(first, second);
        await database.SaveChangesAsync(Cancellation);
        database.ChangeTracker.Clear();

        database.Todos.Remove(await database.Todos.SingleAsync(item => item.Id == first.Id, Cancellation));
        await database.SaveChangesAsync(Cancellation);
        database.ChangeTracker.Clear();

        Assert.Single(await database.Tags.ToListAsync(Cancellation));
        var remaining = await database.Todos.Include(item => item.Tags).SingleAsync(Cancellation);
        Assert.Equal(second.Id, remaining.Id);
        Assert.Equal(tag.Id, Assert.Single(remaining.Tags).Id);
        Assert.Equal(1, await database.Set<Dictionary<string, object>>("todo_tags").CountAsync(Cancellation));
    }
}
