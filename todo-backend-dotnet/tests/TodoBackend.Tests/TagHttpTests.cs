using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Todos;
using Xunit;

namespace TodoBackend.Tests;

public sealed class TagHttpTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData("/api/tags")]
    [InlineData("/api/tags/suggest")]
    [InlineData("/api/tags?search=%20")]
    public async Task MissingOrBlankSearchReturnsEmptyList(string path)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        Assert.Empty((await client.GetFromJsonAsync<List<string>>(path, Cancellation))!);
    }

    [Theory]
    [InlineData("/api/tags?search=%20WoRk%20")]
    [InlineData("/api/tags/suggest?search=%20WoRk%20")]
    public async Task SuggestionsArePublicSortedCaseInsensitiveAndLimited(string path)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            database.Tags.AddRange(Enumerable.Range(0, 12).Reverse().Select(index =>
                new Tag { Name = $"work-{index:00}" }));
            database.Tags.Add(new Tag { Name = "unrelated" });
            await database.SaveChangesAsync(Cancellation);
        }

        var results = (await client.GetFromJsonAsync<List<string>>(path, Cancellation))!;
        Assert.Equal(Enumerable.Range(0, 10).Select(index => $"work-{index:00}"), results);
    }

    [Fact]
    public async Task TagUpdatesReplaceAssociationsReuseNamesAndCanClear()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        using var create = await client.PostAsJsonAsync("/api/todos",
            new { title = "Tags", tags = new[] { " Work ", "WORK", "home" } }, Cancellation);
        var todo = (await create.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.Equal(2, todo.Tags.Count);
        using var update = await client.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { tags = new[] { "work", "new" } }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        var updated = (await update.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.Equal(new[] { "new", "work" }, updated.Tags.Select(tag => tag.Name));
        using var repeated = await client.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { tags = new[] { "work", "new" } }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, repeated.StatusCode);
        using var preserved = await client.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { title = "Preserved" }, Cancellation);
        Assert.Equal(2, (await preserved.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Tags.Count);
        using var clear = await client.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { tags = Array.Empty<string>() }, Cancellation);
        Assert.Empty((await clear.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Tags);
        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        Assert.Equal(3, await database.Tags.CountAsync(Cancellation));
        Assert.Empty(await database.Set<Dictionary<string, object>>("todo_tags").ToListAsync(Cancellation));
    }
}
