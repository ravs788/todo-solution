using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Features.Todos;
using Xunit;

namespace TodoBackend.Tests;

public sealed class ReorderTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task FullAndPartialReordersPersistAndRetryIdempotently()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        var ids = await CreateTasks(client);
        using var full = await client.PutAsJsonAsync("/api/todos/reorder", ids.AsEnumerable().Reverse().ToArray(), Cancellation);
        Assert.Equal(HttpStatusCode.OK, full.StatusCode);
        Assert.Equal(ids.AsEnumerable().Reverse(), (await full.Content.ReadFromJsonAsync<List<TodoResponse>>(Cancellation))!.Select(todo => todo.Id));
        var persistedFull = (await client.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!;
        Assert.Equal(ids.AsEnumerable().Reverse(), persistedFull.Select(todo => todo.Id));
        Assert.Equal(new int?[] { 0, 1, 2 }, persistedFull.Select(todo => todo.SortIndex));
        var partial = new[] { ids[0], ids[2] };
        using var changed = await client.PutAsJsonAsync("/api/todos/reorder", partial, Cancellation);
        Assert.Equal(HttpStatusCode.OK, changed.StatusCode);
        using var retry = await client.PutAsJsonAsync("/api/todos/reorder", partial, Cancellation);
        var saved = (await client.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!;
        Assert.Equal(ids, saved.Select(todo => todo.Id));
        Assert.Equal(new int?[] { 0, 1, 2 }, saved.Select(todo => todo.SortIndex));
    }

    [Fact]
    public async Task ForeignUnknownAndDuplicateIdsAreRejectedAtomically()
    {
        await using var factory = new ApiFactory();
        using var owner = await factory.CreateUserClient("owner");
        using var other = await factory.CreateUserClient("other");
        var ids = await CreateTasks(owner);
        var foreign = await CreateTasks(other);
        foreach (var request in new[] { new[] { ids[1], foreign[0] }, new[] { ids[1], 99999 }, new[] { ids[0], ids[0] } })
        {
            using var response = await owner.PutAsJsonAsync("/api/todos/reorder", request, Cancellation);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            Assert.Equal(ids, (await owner.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!.Select(todo => todo.Id));
        }
    }

    [Fact]
    public async Task EmptyAndNullServiceRequestsPreserveDeterministicLegacyOrder()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        var ids = await CreateTasks(client);
        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var rows = await database.Todos.OrderBy(todo => todo.Id).ToListAsync(Cancellation);
        rows[0].SortIndex = 3;
        rows[1].SortIndex = null;
        rows[2].SortIndex = 3;
        await database.SaveChangesAsync(Cancellation);
        var service = scope.ServiceProvider.GetRequiredService<TodoService>();
        var expected = new[] { ids[1], ids[0], ids[2] };
        Assert.Equal(expected, (await service.Reorder(null, "owner", Cancellation)).Select(todo => todo.Id));
        Assert.Equal(expected, (await service.Reorder([], "owner", Cancellation)).Select(todo => todo.Id));
    }

    [Fact]
    public async Task AnonymousReorderIsDenied()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var response = await client.PutAsJsonAsync("/api/todos/reorder", new[] { 1 }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    private async Task<List<int>> CreateTasks(HttpClient client)
    {
        var ids = new List<int>();
        for (var index = 0; index < 3; index++)
        {
            using var response = await client.PostAsJsonAsync("/api/todos", new { title = $"Task {index}" }, Cancellation);
            ids.Add((await response.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Id);
        }
        return ids;
    }
}
