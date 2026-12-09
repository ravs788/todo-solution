using Microsoft.Extensions.DependencyInjection;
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
}
