using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Todos;
using Xunit;

namespace TodoBackend.Tests;

public sealed class TodoServiceTests
{
    [Fact]
    public async Task ServiceCreatesOwnedOrderedTasksAndDeletesOnlyOwnedRows()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        await using var scope = factory.Services.CreateAsyncScope();
        var service = scope.ServiceProvider.GetRequiredService<TodoService>();
        var cancellation = TestContext.Current.CancellationToken;
        var first = await service.Create(new TodoRequest { Title = "First" }, "owner", cancellation);
        var second = await service.Create(new TodoRequest
        {
            Title = "Second", ReminderAt = new DateTime(2026, 12, 9, 11, 0, 0), Tags = [" tag ", null, "", "TAG"]
        }, "owner", cancellation);
        Assert.Equal(0, first.SortIndex);
        Assert.Equal(1, second.SortIndex);
        Assert.Null(first.ReminderStatus);
        Assert.Equal("Pending", second.ReminderStatus.ToString());
        Assert.Equal("tag", Assert.Single(second.Tags).Name);
        Assert.Empty(await service.List("other", cancellation));
        Assert.Null(await service.Find(first.Id, "other", cancellation));
        Assert.False(await service.Delete(first.Id, "other", cancellation));
        Assert.True(await service.Delete(first.Id, "owner", cancellation));
        Assert.False(await service.Delete(first.Id, "owner", cancellation));
    }

    [Fact]
    public async Task CreatedCompletionAndExplicitMetadataUpdatesPersist()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        await using var scope = factory.Services.CreateAsyncScope();
        var service = scope.ServiceProvider.GetRequiredService<TodoService>();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var cancellation = TestContext.Current.CancellationToken;
        var previousEnd = new DateTime(2026, 12, 1, 10, 0, 0);
        var revisedEnd = previousEnd.AddDays(1);
        var created = await service.Create(new TodoRequest
        {
            Title = "Publish release checklist", Completed = true, ActivityType = "definite",
            EndDate = previousEnd, Priority = "HIGH"
        }, "release-coordinator", cancellation);
        Assert.True(created.Completed);

        var updated = await service.Update(created.Id, new TodoRequest
        {
            ActivityType = "regular", EndDate = revisedEnd, Priority = "LOW"
        }, "release-coordinator", cancellation);
        Assert.NotNull(updated);
        var persisted = await database.Todos.AsNoTracking().SingleAsync(todo => todo.Id == created.Id, cancellation);
        Assert.True(persisted.Completed);
        Assert.Equal("Publish release checklist", persisted.Title);
        Assert.Equal("regular", persisted.ActivityType);
        Assert.Equal(revisedEnd, persisted.EndDate);
        Assert.Equal(Priority.Low, persisted.Priority);
    }
}
