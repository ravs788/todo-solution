using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using TodoBackend.Api.Features.Todos;
using Xunit;

namespace TodoBackend.Tests;

public sealed class TodoHttpTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task LastSuccessfulSaveWinsWhenTwoSessionsEditTheSameTask()
    {
        const string username = "shared-owner";
        await using var factory = new ApiFactory();
        using var firstSession = await factory.CreateUserClient(username);
        using var secondSession = factory.CreateClient();
        using var login = await secondSession.PostAsJsonAsync("/api/auth/login",
            new { username, password = "synthetic-password" }, Cancellation);
        login.EnsureSuccessStatusCode();
        secondSession.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await login.Content.ReadAsStringAsync(Cancellation));

        using var created = await firstSession.PostAsJsonAsync("/api/todos",
            new TodoRequest { Title = "Original title", Priority = "medium" }, Cancellation);
        created.EnsureSuccessStatusCode();
        var taskId = (await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Id;
        var path = $"/api/todos/{taskId}";
        var firstDraft = (await firstSession.GetFromJsonAsync<TodoResponse>(path, Cancellation))!;
        var secondDraft = (await secondSession.GetFromJsonAsync<TodoResponse>(path, Cancellation))!;
        Assert.Equal(firstDraft.Title, secondDraft.Title);
        Assert.Equal("MEDIUM", secondDraft.Priority);

        using var firstSave = await firstSession.PutAsJsonAsync(path,
            new TodoRequest { Title = firstDraft.Title, Priority = "high" }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, firstSave.StatusCode);
        Assert.Equal("HIGH", (await firstSave.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Priority);

        using var secondSave = await secondSession.PutAsJsonAsync(path,
            new TodoRequest { Title = "New title", Priority = secondDraft.Priority }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, secondSave.StatusCode);
        var saved = (await firstSession.GetFromJsonAsync<TodoResponse>(path, Cancellation))!;
        Assert.Equal("New title", saved.Title);
        Assert.Equal("MEDIUM", saved.Priority);
    }

    [Fact]
    public async Task RestoreRetriesReplayTheOwnedTaskAndDoNotResurrectItAfterRedo()
    {
        await using var factory = new ApiFactory();
        using var owner = await factory.CreateUserClient("owner");
        using var other = await factory.CreateUserClient("other");
        var key = Guid.NewGuid();

        async Task<HttpResponseMessage> Restore(HttpClient client, Guid operation)
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, "/api/todos")
            {
                Content = JsonContent.Create(new TodoRequest { Title = "Restore", Priority = "high", Tags = ["work"] })
            };
            request.Headers.Add("Idempotency-Key", operation.ToString());
            return await client.SendAsync(request, Cancellation);
        }

        var requests = new[] { Restore(owner, key), Restore(owner, key) };
        await Task.WhenAll(requests);
        using var first = await requests[0];
        using var retry = await requests[1];
        first.EnsureSuccessStatusCode();
        retry.EnsureSuccessStatusCode();
        var restored = (await first.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        var replayed = (await retry.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.Equal(restored.Id, replayed.Id);
        Assert.Equal("HIGH", replayed.Priority);
        Assert.Equal("work", Assert.Single(replayed.Tags).Name);
        Assert.Single((await owner.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!);
        using var independent = await Restore(other, key);
        independent.EnsureSuccessStatusCode();
        Assert.NotEqual(restored.Id, (await independent.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Id);

        using var redo = await owner.DeleteAsync($"/api/todos/{restored.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, redo.StatusCode);
        using var expired = await Restore(owner, key);
        Assert.Equal(HttpStatusCode.Gone, expired.StatusCode);
        Assert.Empty((await owner.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!);
        using var newUndo = await Restore(owner, Guid.NewGuid());
        newUndo.EnsureSuccessStatusCode();
        Assert.NotEqual(restored.Id, (await newUndo.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!.Id);
    }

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
