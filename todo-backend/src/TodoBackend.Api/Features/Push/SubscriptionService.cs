using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;

namespace TodoBackend.Api.Features.Push;

public sealed record SubscriptionKeys(string? P256dh, string? Auth);
public sealed record SubscriptionRequest(string? Endpoint, SubscriptionKeys? Keys);
public sealed record SubscriptionSummary(long Id, string? Endpoint);

public sealed class SubscriptionService(TodoDbContext database)
{
    public static bool IsValid(SubscriptionRequest request)
    {
        if (!Uri.TryCreate(request.Endpoint, UriKind.Absolute, out var endpoint) ||
            endpoint.Scheme != Uri.UriSchemeHttps || !string.IsNullOrEmpty(endpoint.UserInfo) ||
            !string.IsNullOrEmpty(endpoint.Fragment) ||
            !(endpoint.Host == "fcm.googleapis.com" ||
              endpoint.Host == "updates.push.services.mozilla.com" ||
              endpoint.Host.EndsWith(".push.services.mozilla.com", StringComparison.Ordinal) ||
              endpoint.Host == "web.push.apple.com" ||
              endpoint.Host.EndsWith(".push.apple.com", StringComparison.Ordinal)) ||
            endpoint.Port != 443 || request.Keys?.P256dh is null || request.Keys.Auth is null)
        {
            return false;
        }
        try
        {
            var key = Base64UrlEncoder.DecodeBytes(request.Keys.P256dh);
            if (key.Length != 65 || key[0] != 4 || Base64UrlEncoder.DecodeBytes(request.Keys.Auth).Length != 16)
            {
                return false;
            }
            using var agreement = ECDiffieHellman.Create(new ECParameters
            {
                Curve = ECCurve.NamedCurves.nistP256,
                Q = new ECPoint { X = key[1..33], Y = key[33..65] }
            });
            return true;
        }
        catch (Exception exception) when (exception is FormatException or CryptographicException)
        {
            return false;
        }
    }

    public async Task Save(long userId, SubscriptionRequest request, CancellationToken cancellationToken)
    {
        await using var transaction = await database.Database.BeginTransactionAsync(cancellationToken);
        if (!await database.PushSubscriptions.AnyAsync(
            item => item.UserId == userId && item.Endpoint == request.Endpoint, cancellationToken))
        {
            database.PushSubscriptions.Add(new PushSubscription
            {
                UserId = userId, Endpoint = request.Endpoint,
                P256dhKey = request.Keys!.P256dh, AuthKey = request.Keys.Auth
            });
            await database.SaveChangesAsync(cancellationToken);
        }
        await transaction.CommitAsync(cancellationToken);
    }

    public Task<int> Remove(long userId, string endpoint, CancellationToken cancellationToken) =>
        database.PushSubscriptions.Where(item => item.UserId == userId && item.Endpoint == endpoint)
            .ExecuteDeleteAsync(cancellationToken);

    public Task<int> RemoveAll(long userId, CancellationToken cancellationToken) =>
        database.PushSubscriptions.Where(item => item.UserId == userId).ExecuteDeleteAsync(cancellationToken);

    public async Task<List<SubscriptionSummary>> List(long userId, CancellationToken cancellationToken) =>
        await database.PushSubscriptions.Where(item => item.UserId == userId).OrderBy(item => item.Id)
            .Select(item => new SubscriptionSummary(item.Id, item.Endpoint)).ToListAsync(cancellationToken);

    public Task<bool> HasActive(long userId, CancellationToken cancellationToken) =>
        database.PushSubscriptions.AnyAsync(item => item.UserId == userId, cancellationToken);
}
