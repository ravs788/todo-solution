using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;

namespace TodoBackend.Api.Features.Push;

public sealed record SubscriptionKeys(string? P256dh, string? Auth);
public sealed record SubscriptionRequest(string? Endpoint, SubscriptionKeys? Keys);
public sealed record SubscriptionSummary(long Id, string? Endpoint);

public sealed class SubscriptionService(TodoDbContext database)
{
    public Task Save(long userId, SubscriptionRequest request, CancellationToken cancellationToken) =>
        database.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO push_subscription (user_id, endpoint, p256dh_key, auth_key)
            VALUES ({userId}, {request.Endpoint}, {request.Keys!.P256dh}, {request.Keys.Auth})
            ON CONFLICT (user_id, endpoint) DO UPDATE SET
                p256dh_key = excluded.p256dh_key,
                auth_key = excluded.auth_key
            """, cancellationToken);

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
