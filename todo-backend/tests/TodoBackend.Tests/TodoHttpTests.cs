using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using TodoBackend.Api.Features.Todos;
using Xunit;

namespace TodoBackend.Tests;

public sealed class TodoHttpTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task CrudPersistsLegacyFieldsAndKeepsOwnersIsolated()
    {
        await using var factory = new ApiFactory();
        using var owner = await factory.CreateUserClient("owner");
        using var other = await factory.CreateUserClient("other");
        using var anonymous = factory.CreateClient();
        var request = new TodoRequest
        {
            Title = "Task", Completed = false, StartDate = new DateTime(2026, 12, 9, 10, 0, 0),
            ActivityType = "definite", ReminderAt = new DateTime(2026, 12, 9, 11, 0, 0),
            Priority = "high", Tags = [" Work ", "work", "", null]
        };
        using var created = await owner.PostAsJsonAsync("/api/todos", request, Cancellation);
        Assert.Equal(HttpStatusCode.OK, created.StatusCode);
        var todo = (await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.True(todo.Id > 0);
        Assert.Equal("owner", todo.Username);
        Assert.Equal(0, todo.SortIndex);
        Assert.Equal("HIGH", todo.Priority);
        Assert.Equal("PENDING", todo.ReminderStatus);
        Assert.Equal(request.StartDate, todo.StartDate);
        Assert.Equal("work", Assert.Single(todo.Tags).Name);
        using var own = await owner.GetAsync($"/api/todos/{todo.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.OK, own.StatusCode);
        using var denied = await anonymous.GetAsync("/api/todos", Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, denied.StatusCode);
        Assert.Empty((await other.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!);
        using var foreignRead = await other.GetAsync($"/api/todos/{todo.Id}", Cancellation);
        using var foreignUpdate = await other.PutAsJsonAsync($"/api/todos/{todo.Id}", new { title = "stolen" }, Cancellation);
        using var foreignDelete = await other.DeleteAsync($"/api/todos/{todo.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, foreignRead.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, foreignUpdate.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, foreignDelete.StatusCode);

        using var updated = await owner.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { title = "Updated", completed = true, tags = Array.Empty<string>() }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, updated.StatusCode);
        var saved = (await updated.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.Equal("Updated", saved.Title);
        Assert.True(saved.Completed);
        Assert.NotNull(saved.EndDate);
        Assert.Null(saved.ReminderAt);
        Assert.Null(saved.ReminderStatus);
        Assert.Empty(saved.Tags);
        Assert.Equal(request.StartDate, saved.StartDate);
        using var deleted = await owner.DeleteAsync($"/api/todos/{todo.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        using var missing = await owner.GetAsync($"/api/todos/{todo.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    public async Task CreateRejectsMissingOrBlankTitle(string? title)
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        using var response = await client.PostAsJsonAsync("/api/todos", new { title }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("invalid")]
    [InlineData("1")]
    public async Task InvalidPriorityIsRejectedWithoutPersistingPartialChanges(string priority)
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        using var response = await client.PostAsJsonAsync("/api/todos",
            new { title = "Rejected", priority, tags = new[] { "rollback" } }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty((await client.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!);
    }

    [Fact]
    public async Task NullFieldsPreserveValuesExceptReminderAndStartDateUpdatesAreIgnored()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        var date = new DateTime(2026, 12, 9, 10, 0, 0);
        using var created = await client.PostAsJsonAsync("/api/todos", new
        {
            title = "Original", startDate = date, endDate = date.AddHours(1),
            reminderAt = date, activityType = "regular", priority = "LOW"
        }, Cancellation);
        var todo = (await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        using var updated = await client.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { startDate = date.AddDays(1) }, Cancellation);
        var saved = (await updated.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.Equal("Original", saved.Title);
        Assert.Equal(date, saved.StartDate);
        Assert.Equal(date.AddHours(1), saved.EndDate);
        Assert.Equal("regular", saved.ActivityType);
        Assert.Equal("LOW", saved.Priority);
        Assert.Null(saved.ReminderAt);
    }

    [Theory]
    [InlineData("GET")]
    [InlineData("PUT")]
    [InlineData("DELETE")]
    public async Task MissingOwnedIdReturnsNotFound(string method)
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("owner");
        using var request = new HttpRequestMessage(new HttpMethod(method), "/api/todos/99999");
        if (method == "PUT")
        {
            request.Content = JsonContent.Create(new { title = "Missing" });
        }
        using var response = await client.SendAsync(request, Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("POST")]
    [InlineData("PUT")]
    [InlineData("DELETE")]
    public async Task AnonymousMutationsAreDenied(string method)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var request = new HttpRequestMessage(new HttpMethod(method),
            method == "POST" ? "/api/todos" : "/api/todos/1") { Content = JsonContent.Create(new { title = "Denied" }) };
        using var response = await client.SendAsync(request, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public void RequestJsonRoundTripsNullableFieldsAndCamelCase()
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        var request = new TodoRequest { Title = "Roundtrip", Completed = true, Tags = ["tag"], Priority = "HIGH" };
        var json = JsonSerializer.Serialize(request, options);
        using var document = JsonDocument.Parse(json);
        Assert.Equal("Roundtrip", document.RootElement.GetProperty("title").GetString());
        Assert.Equal(JsonValueKind.Null, document.RootElement.GetProperty("reminderAt").ValueKind);
        var decoded = JsonSerializer.Deserialize<TodoRequest>(json, options)!;
        Assert.Equal(request.Title, decoded.Title);
        Assert.Equal(request.Completed, decoded.Completed);
        Assert.Equal(request.Tags, decoded.Tags);
        Assert.Equal(request.Priority, decoded.Priority);
    }
}
