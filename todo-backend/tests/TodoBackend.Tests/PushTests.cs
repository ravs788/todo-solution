using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using TodoBackend.Api.Data;
using TodoBackend.Api.Features.Push;
using WebPush;
using Xunit;
using StoredSubscription = TodoBackend.Api.Data.Entities.PushSubscription;

namespace TodoBackend.Tests;

public sealed class PushTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ConfiguredVapidIdentityKeepsAStoredSubscriptionUsableAfterRestart()
    {
        var directory = Directory.CreateTempSubdirectory("todo-vapid-");
        var databasePath = Path.Combine(directory.FullName, "push.db");
        var identity = VapidHelper.GenerateVapidKeys();
        identity.Subject = "mailto:test@example.invalid";
        var request = ValidRequest();

        try
        {
            await using (var first = new ApiFactory(databasePath, vapid: identity))
            {
                using var owner = await first.CreateUserClient("push-restart-owner");
                Assert.Equal(identity.PublicKey, await ReadPublicKey(owner));
                using var registered = await owner.PostAsJsonAsync("/api/push/subscribe", request, Cancellation);
                Assert.Equal(HttpStatusCode.OK, registered.StatusCode);
            }

            await using var restarted = new ApiFactory(databasePath, vapid: identity);
            using var client = restarted.CreateClient();
            Assert.Equal(identity.PublicKey, await ReadPublicKey(client));
            using var login = await client.PostAsJsonAsync("/api/auth/login",
                new { username = "push-restart-owner", password = "synthetic-password" }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, login.StatusCode);
            client.DefaultRequestHeaders.Authorization = new("Bearer",
                await login.Content.ReadAsStringAsync(Cancellation));
            var registrations = await client.GetFromJsonAsync<List<SubscriptionSummary>>(
                "/api/push/subscriptions", Cancellation);
            Assert.Equal(request.Endpoint, Assert.Single(registrations!).Endpoint);

            await using var scope = restarted.Services.CreateAsyncScope();
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            var registration = await database.PushSubscriptions.SingleAsync(Cancellation);
            var handler = new CapturingHandler(201);
            using var transport = new HttpClient(handler);
            var sender = new WebPushSender(transport, scope.ServiceProvider.GetRequiredService<VapidDetails>());
            Assert.Equal(PushOutcome.Sent, await sender.Send(registration, "restart-check", Cancellation));
            Assert.Contains(identity.PublicKey, handler.VapidHeaders);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Theory]
    [InlineData("missing")]
    [InlineData("malformed")]
    [InlineData("mismatched")]
    [InlineData("subject")]
    public async Task InvalidVapidConfigurationFailsStartupWithoutDisclosingTheKey(string invalid)
    {
        var identity = VapidHelper.GenerateVapidKeys();
        identity.Subject = invalid == "subject" ? "file:///invalid-contact" : "mailto:test@example.invalid";
        identity.PublicKey = invalid switch
        {
            "missing" => null!,
            "malformed" => "not-a-p256-key",
            "mismatched" => VapidHelper.GenerateVapidKeys().PublicKey,
            _ => identity.PublicKey
        };
        var directory = Directory.CreateTempSubdirectory("todo-invalid-vapid-");
        var databasePath = Path.Combine(directory.FullName, "push.db");
        try
        {
            await using var factory = new ApiFactory(databasePath, vapid: identity);
            var error = Assert.Throws<InvalidOperationException>(() => factory.CreateClient());
            Assert.Contains(invalid == "subject" ? "Vapid:Subject" : "Vapid:PublicKey", error.Message);
            Assert.False(error.ToString().Contains(identity.PrivateKey, StringComparison.Ordinal));
            Assert.False(File.Exists(databasePath));
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private async Task<string> ReadPublicKey(HttpClient client)
    {
        var payload = await client.GetFromJsonAsync<Dictionary<string, string>>("/api/push/public-key", Cancellation);
        return Assert.Single(payload!).Value;
    }

    [Fact]
    public async Task SubscriptionLifecycleIsOwnedIdempotentAndRedacted()
    {
        await using var factory = new ApiFactory();
        using var owner = await factory.CreateUserClient("owner");
        using var other = await factory.CreateUserClient("other");
        var request = ValidRequest();
        using var saved = await owner.PostAsJsonAsync("/api/push/subscribe", request, Cancellation);
        using var repeated = await owner.PostAsJsonAsync("/api/push/subscribe", request, Cancellation);
        Assert.Equal(HttpStatusCode.OK, saved.StatusCode);
        Assert.Equal(HttpStatusCode.OK, repeated.StatusCode);
        var rotated = ValidRequest();
        using var updated = await owner.PostAsJsonAsync("/api/push/subscribe", rotated, Cancellation);
        Assert.Equal(HttpStatusCode.OK, updated.StatusCode);
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            var stored = await database.PushSubscriptions.SingleAsync(Cancellation);
            Assert.Equal(rotated.Keys!.P256dh, stored.P256dhKey);
            Assert.Equal(rotated.Keys.Auth, stored.AuthKey);
        }
        using var list = await owner.GetAsync("/api/push/subscriptions", Cancellation);
        var json = await list.Content.ReadAsStringAsync(Cancellation);
        using var document = JsonDocument.Parse(json);
        Assert.Single(document.RootElement.EnumerateArray());
        Assert.DoesNotContain("password", json);
        Assert.DoesNotContain("authKey", json);
        Assert.DoesNotContain("user", json);
        Assert.Empty((await other.GetFromJsonAsync<List<SubscriptionSummary>>("/api/push/subscriptions", Cancellation))!);
        using var foreignRemoval = await other.PostAsJsonAsync("/api/push/unsubscribe", new { request.Endpoint }, Cancellation);
        using var status = JsonDocument.Parse(await owner.GetStringAsync("/api/push/status", Cancellation));
        Assert.True(status.RootElement.GetProperty("hasActiveSubscription").GetBoolean());
        using var removed = await owner.PostAsJsonAsync("/api/push/unsubscribe", new { request.Endpoint }, Cancellation);
        using var removedAgain = await owner.PostAsJsonAsync("/api/push/unsubscribe", new { request.Endpoint }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, removed.StatusCode);
        Assert.Equal(HttpStatusCode.OK, removedAgain.StatusCode);
        using var emptyStatus = JsonDocument.Parse(await owner.GetStringAsync("/api/push/status", Cancellation));
        Assert.False(emptyStatus.RootElement.GetProperty("hasActiveSubscription").GetBoolean());
    }

    [Theory]
    [InlineData("/api/push/subscriptions", "GET")]
    [InlineData("/api/push/status", "GET")]
    [InlineData("/api/push/subscribe", "POST")]
    [InlineData("/api/push/unsubscribe", "POST")]
    public async Task AnonymousSubscriptionCallsAreDenied(string path, string method)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(new HttpMethod(method), path) { Content = JsonContent.Create(new { }) };
        using var response = await client.SendAsync(request, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task InvalidPayloadsAreRejectedAndRemovalRequiresEndpoint()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        using var invalid = await client.PostAsJsonAsync("/api/push/subscribe", new { }, Cancellation);
        using var noEndpoint = await client.PostAsJsonAsync("/api/push/unsubscribe", new { }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, noEndpoint.StatusCode);
    }

    [Theory]
    [InlineData("http://localhost/push")]
    [InlineData("https://127.0.0.1/push")]
    [InlineData("https://example.invalid/push")]
    [InlineData(null)]
    [InlineData("https://fcm.googleapis.com/push#fragment")]
    [InlineData("https://fcm.googleapis.com:8443/push")]
    public void UnsafeDeliveryTargetsAreRejected(string? endpoint)
    {
        Assert.False(SubscriptionValidation.IsValid(ValidRequest() with { Endpoint = endpoint }));
    }

    [Theory]
    [InlineData("https://updates.push.services.mozilla.com/push")]
    [InlineData("https://delivery.push.services.mozilla.com/push")]
    [InlineData("https://web.push.apple.com/push")]
    [InlineData("https://delivery.push.apple.com:443/push")]
    public void SupportedDeliveryTargetsAreAccepted(string endpoint)
    {
        Assert.True(SubscriptionValidation.IsValid(ValidRequest() with { Endpoint = endpoint }));
    }

    [Fact]
    public void SubscriptionRequiresBothKeys()
    {
        var request = ValidRequest();
        var keys = request.Keys!;
        Assert.False(SubscriptionValidation.IsValid(request with { Keys = null }));
        Assert.False(SubscriptionValidation.IsValid(request with { Keys = keys with { P256dh = null } }));
        Assert.False(SubscriptionValidation.IsValid(request with { Keys = keys with { Auth = null } }));
    }

    [Fact]
    public void SubscriptionRejectsWrongKeyLengthsAndPointFormat()
    {
        var request = ValidRequest();
        var keys = request.Keys!;
        var shortPoint = Base64UrlEncoder.Encode(new byte[64]);
        var invalidPointFormat = Base64UrlEncoder.Encode(new byte[65]);
        var shortAuthSecret = Base64UrlEncoder.Encode(new byte[15]);
        Assert.False(SubscriptionValidation.IsValid(request with { Keys = keys with { P256dh = shortPoint } }));
        Assert.False(SubscriptionValidation.IsValid(request with { Keys = keys with { P256dh = invalidPointFormat } }));
        Assert.False(SubscriptionValidation.IsValid(request with { Keys = keys with { Auth = shortAuthSecret } }));
    }

    [Fact]
    public async Task ServiceRemoveAllDeletesOnlyTheCurrentUser()
    {
        await using var factory = new ApiFactory();
        using var owner = await factory.CreateUserClient("owner");
        using var other = await factory.CreateUserClient("other");
        using var first = await owner.PostAsJsonAsync("/api/push/subscribe", ValidRequest(), Cancellation);
        using var second = await other.PostAsJsonAsync("/api/push/subscribe",
            ValidRequest() with { Endpoint = "https://fcm.googleapis.com/fcm/send/other-browser" }, Cancellation);
        second.EnsureSuccessStatusCode();
        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var id = await database.Users.Where(user => user.Username == "owner").Select(user => user.Id).SingleAsync(Cancellation);
        var service = scope.ServiceProvider.GetRequiredService<SubscriptionService>();
        Assert.Equal(1, await service.RemoveAll(id, Cancellation));
        Assert.False(await service.HasActive(id, Cancellation));
        Assert.Equal(1, await database.PushSubscriptions.CountAsync(Cancellation));
    }

    [Fact]
    public async Task EndpointTransfersOnlyWithTheExistingSubscriptionKeys()
    {
        await using var factory = new ApiFactory();
        using var owner = await factory.CreateUserClient("owner");
        using var other = await factory.CreateUserClient("other");
        var browser = ValidRequest();
        using var initial = await owner.PostAsJsonAsync("/api/push/subscribe", browser, Cancellation);
        initial.EnsureSuccessStatusCode();
        using var refused = await other.PostAsJsonAsync("/api/push/subscribe", ValidRequest(), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Single((await owner.GetFromJsonAsync<List<SubscriptionSummary>>("/api/push/subscriptions", Cancellation))!);
        Assert.Empty((await other.GetFromJsonAsync<List<SubscriptionSummary>>("/api/push/subscriptions", Cancellation))!);
        using var transferred = await other.PostAsJsonAsync("/api/push/subscribe", browser, Cancellation);
        transferred.EnsureSuccessStatusCode();
        Assert.Empty((await owner.GetFromJsonAsync<List<SubscriptionSummary>>("/api/push/subscriptions", Cancellation))!);
        Assert.Equal(browser.Endpoint, Assert.Single((await other.GetFromJsonAsync<List<SubscriptionSummary>>("/api/push/subscriptions", Cancellation))!).Endpoint);
    }

    [Theory]
    [InlineData(201, PushOutcome.Sent)]
    [InlineData(404, PushOutcome.Expired)]
    [InlineData(410, PushOutcome.Expired)]
    [InlineData(503, PushOutcome.Retry)]
    public async Task WebPushEncryptsPayloadAndHandlesProviderStatus(int status, PushOutcome expected)
    {
        var identity = VapidHelper.GenerateVapidKeys();
        identity.Subject = "mailto:test@example.invalid";
        var request = ValidRequest();
        var handler = new CapturingHandler(status);
        using var client = new HttpClient(handler);
        var sender = new WebPushSender(client, identity);
        var result = await sender.Send(new StoredSubscription
        {
            Endpoint = request.Endpoint, P256dhKey = request.Keys!.P256dh, AuthKey = request.Keys.Auth
        }, "{\"title\":\"synthetic-private-payload\"}", Cancellation);
        Assert.Equal(expected, result);
        Assert.True(handler.HasAuthorization);
        Assert.True(handler.EncryptedLength > 0);
        Assert.False(handler.ContainsPlaintext);
    }

    private static SubscriptionRequest ValidRequest() => new(
        "https://fcm.googleapis.com/fcm/send/synthetic",
        new SubscriptionKeys(VapidHelper.GenerateVapidKeys().PublicKey,
            Base64UrlEncoder.Encode(RandomNumberGenerator.GetBytes(16))));

    private sealed class CapturingHandler(int status) : HttpMessageHandler
    {
        public bool HasAuthorization { get; private set; }
        public int EncryptedLength { get; private set; }
        public bool ContainsPlaintext { get; private set; }
        public string VapidHeaders { get; private set; } = "";

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            HasAuthorization = request.Headers.Contains("Authorization");
            VapidHeaders = string.Join(' ', request.Headers
                .Where(header => header.Key == "Authorization" || header.Key == "Crypto-Key")
                .SelectMany(header => header.Value));
            var bytes = await request.Content!.ReadAsByteArrayAsync(cancellationToken);
            EncryptedLength = bytes.Length;
            ContainsPlaintext = System.Text.Encoding.UTF8.GetString(bytes).Contains("synthetic-private-payload", StringComparison.Ordinal);
            return new HttpResponseMessage((HttpStatusCode)status);
        }
    }
}
