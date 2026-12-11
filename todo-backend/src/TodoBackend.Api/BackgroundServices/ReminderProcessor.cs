using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Push;

namespace TodoBackend.Api.BackgroundServices;

public sealed class ReminderGate : IDisposable
{
    public SemaphoreSlim Lock { get; } = new(1, 1);
    public void Dispose() => Lock.Dispose();
}

public sealed class ReminderProcessor(
    TodoDbContext database, IPushSender sender, TimeProvider clock, ReminderGate gate)
{
    public async Task Process(CancellationToken cancellationToken)
    {
        await gate.Lock.WaitAsync(cancellationToken);
        try
        {
            var now = clock.GetLocalNow().DateTime;
            var due = await database.Todos.AsNoTracking().Where(todo =>
                todo.ReminderStatus == ReminderStatus.Pending && todo.ReminderAt <= now &&
                todo.ReminderAttempts < 3 &&
                database.Users.Any(user => user.Username == todo.Username && user.Status == "ACTIVE" &&
                    database.PushSubscriptions.Any(subscription => subscription.UserId == user.Id)) &&
                (todo.NextReminderAttemptAt == null || todo.NextReminderAttemptAt <= now))
                .OrderBy(todo => todo.Id).Take(100).ToListAsync(cancellationToken);
            foreach (var todo in due)
            {
                await Deliver(todo, now, cancellationToken);
            }
        }
        finally
        {
            gate.Lock.Release();
        }
    }

    private async Task Deliver(TodoItem todo, DateTime now, CancellationToken cancellationToken)
    {
        var user = await database.Users.AsNoTracking().SingleOrDefaultAsync(
            user => user.Username == todo.Username && user.Status == "ACTIVE", cancellationToken);
        if (user is null)
        {
            return;
        }
        var subscriptions = await database.PushSubscriptions.AsNoTracking()
            .Where(item => item.UserId == user.Id).ToListAsync(cancellationToken);
        if (subscriptions.Count == 0)
        {
            return;
        }

        var payload = JsonSerializer.Serialize(new
        {
            title = "Todo Reminder", body = $"Reminder: {todo.Title}",
            icon = "/logo192.png", badge = "/logo192.png", tag = $"reminder-{todo.Id}-{todo.ReminderVersion}"
        });
        var sent = false;
        foreach (var subscription in subscriptions)
        {
            PushOutcome outcome;
            try
            {
                outcome = await sender.Send(subscription, payload, cancellationToken);
            }
            catch (HttpRequestException)
            {
                outcome = PushOutcome.Retry;
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                outcome = PushOutcome.Retry;
            }
            if (outcome == PushOutcome.Expired)
            {
                await database.PushSubscriptions.Where(item => item.Id == subscription.Id &&
                    item.P256dhKey == subscription.P256dhKey && item.AuthKey == subscription.AuthKey)
                    .ExecuteDeleteAsync(cancellationToken);
            }
            sent |= outcome == PushOutcome.Sent;
        }

        var attempts = todo.ReminderAttempts + 1;
        var status = sent ? ReminderStatus.Sent :
            attempts >= 3 ? ReminderStatus.Failed : ReminderStatus.Pending;
        await database.Todos.Where(item => item.Id == todo.Id &&
            item.ReminderVersion == todo.ReminderVersion && item.ReminderStatus == ReminderStatus.Pending)
            .ExecuteUpdateAsync(update => update
                .SetProperty(item => item.ReminderStatus, status)
                .SetProperty(item => item.ReminderAttempts, attempts)
                .SetProperty(item => item.NextReminderAttemptAt,
                    sent ? (DateTime?)null : now.AddSeconds(30 * attempts)), cancellationToken);
    }
}
