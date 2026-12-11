using System.Net;
using System.Net.Http.Json;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Todos;
using Xunit;

namespace TodoBackend.Tests;

public sealed class FinalLifecycleTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task FirstCompletionPersistsTheEndDateProvidedByTheClient()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("completion-owner");
        using var created = await client.PostAsJsonAsync("/api/todos", new { title = "Verify release" }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, created.StatusCode);
        var todo = (await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        var confirmedEnd = new DateTime(2026, 12, 1, 15, 30, 0);
        Assert.False(todo.Completed);

        using var updated = await client.PutAsJsonAsync($"/api/todos/{todo.Id}",
            new { completed = true, endDate = confirmedEnd }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, updated.StatusCode);

        using var retrieved = await client.GetAsync($"/api/todos/{todo.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.OK, retrieved.StatusCode);
        var persisted = (await retrieved.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
        Assert.True(persisted.Completed);
        Assert.Equal(confirmedEnd, persisted.EndDate);
    }

    [Fact]
    public async Task RestartDropsFinalEntitiesSessionsAndPushIdentityWithoutCreatingDatabaseFiles()
    {
        string token;
        string publicKey;
        await using (var first = new ApiFactory())
        {
            using var owner = await first.CreateUserClient("lifecycle-owner");
            token = owner.DefaultRequestHeaders.Authorization!.Parameter!;
            publicKey = await owner.GetStringAsync("/api/push/public-key", Cancellation);
            using var created = await owner.PostAsJsonAsync("/api/todos", new
            {
                title = "Memory lifecycle", activityType = "definite", tags = new[] { "lifecycle" },
                reminderAt = new DateTime(2100, 1, 1), priority = "HIGH"
            }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, created.StatusCode);
            var todo = (await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation))!;
            Assert.Equal("PENDING", todo.ReminderStatus);
            await using var scope = first.Services.CreateAsyncScope();
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            var user = await database.Users.SingleAsync(Cancellation);
            database.PushSubscriptions.Add(new PushSubscription
            {
                UserId = user.Id, Endpoint = "https://fcm.googleapis.com/fcm/send/lifecycle",
                P256dhKey = "synthetic", AuthKey = "synthetic"
            });
            await database.SaveChangesAsync(Cancellation);
            Assert.Single(await database.Todos.Include(item => item.Tags).ToListAsync(Cancellation));
            Assert.Single(await database.Tags.ToListAsync(Cancellation));
            Assert.Single(await database.PushSubscriptions.ToListAsync(Cancellation));
            var settings = new SqliteConnectionStringBuilder(database.Database.GetConnectionString());
            Assert.Equal(SqliteOpenMode.Memory, settings.Mode);
            await database.Database.OpenConnectionAsync(Cancellation);
            await using var command = database.Database.GetDbConnection().CreateCommand();
            command.CommandText = "PRAGMA database_list";
            await using var reader = await command.ExecuteReaderAsync(Cancellation);
            while (await reader.ReadAsync(Cancellation)) Assert.Equal("", reader.GetString(2));
        }

        await using var restarted = new ApiFactory();
        using var anonymous = restarted.CreateClient();
        await using (var scope = restarted.Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            Assert.Empty(await database.Users.ToListAsync(Cancellation));
            Assert.Empty(await database.Todos.ToListAsync(Cancellation));
            Assert.Empty(await database.Tags.ToListAsync(Cancellation));
            Assert.Empty(await database.PushSubscriptions.ToListAsync(Cancellation));
            Assert.Empty(await database.Set<Dictionary<string, object>>("todo_tags").ToListAsync(Cancellation));
        }
        using var recreated = await restarted.CreateUserClient("lifecycle-owner");
        recreated.DefaultRequestHeaders.Authorization = new("Bearer", token);
        using var rejected = await recreated.GetAsync("/api/push/status", Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, rejected.StatusCode);
        Assert.NotEqual(publicKey, await anonymous.GetStringAsync("/api/push/public-key", Cancellation));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task ReopeningDevelopmentDatabasePreservesDataAndChecksSigningKey(bool reuseSigningKey)
    {
        var directory = Directory.CreateTempSubdirectory("todo-file-lifecycle-");
        var databasePath = Path.Combine(directory.FullName, "restart.db");
        const string username = "file-lifecycle-owner";
        const string title = "Persisted across restart";
        const string tagName = "restart-check";
        var originalKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
        var restartedKey = reuseSigningKey ? originalKey : Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        try
        {
            int todoId;
            AuthenticationHeaderValue originalSession;
            await using (var first = new ApiFactory(databasePath, originalKey))
            {
                using var owner = await first.CreateUserClient(username);
                originalSession = Assert.IsType<AuthenticationHeaderValue>(owner.DefaultRequestHeaders.Authorization);
                using var created = await owner.PostAsJsonAsync("/api/todos",
                    new { title, tags = new[] { tagName }, priority = "HIGH" }, Cancellation);
                Assert.Equal(HttpStatusCode.OK, created.StatusCode);
                var todo = Assert.IsType<TodoResponse>(
                    await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation));
                todoId = todo.Id;
            }

            Assert.True(File.Exists(databasePath), "The first host should create the configured SQLite file.");

            await using var reopened = new ApiFactory(databasePath, restartedKey);
            using var client = reopened.CreateClient();
            client.DefaultRequestHeaders.Authorization = originalSession;
            using var oldSession = await client.GetAsync("/api/push/status", Cancellation);
            Assert.Equal(reuseSigningKey ? HttpStatusCode.OK : HttpStatusCode.Unauthorized, oldSession.StatusCode);

            await using var scope = reopened.Services.CreateAsyncScope();
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            Assert.NotEmpty(await database.Database.GetAppliedMigrationsAsync(Cancellation));
            using var login = await client.PostAsJsonAsync("/api/auth/login",
                new { username, password = "synthetic-password" }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, login.StatusCode);
            client.DefaultRequestHeaders.Authorization = new("Bearer",
                await login.Content.ReadAsStringAsync(Cancellation));

            using var retrieved = await client.GetAsync($"/api/todos/{todoId}", Cancellation);
            Assert.Equal(HttpStatusCode.OK, retrieved.StatusCode);
            var saved = Assert.IsType<TodoResponse>(
                await retrieved.Content.ReadFromJsonAsync<TodoResponse>(Cancellation));
            Assert.Equal(todoId, saved.Id);
            Assert.Equal(title, saved.Title);
            Assert.Equal("HIGH", saved.Priority);
            Assert.Equal(tagName, Assert.Single(saved.Tags).Name);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Theory]
    [InlineData("invalid-configured-signing-key")]
    [InlineData("c2hvcnQ=")]
    [InlineData("")]
    public async Task InvalidConfiguredJwtKeyFailsBeforeCreatingDatabase(string signingKey)
    {
        var directory = Directory.CreateTempSubdirectory("todo-invalid-signing-key-");
        var databasePath = Path.Combine(directory.FullName, "restart.db");
        try
        {
            await using var factory = new ApiFactory(databasePath, signingKey);
            var error = Assert.Throws<InvalidOperationException>(() => factory.CreateClient());
            Assert.Contains("Authentication:JwtSigningKey", error.Message);
            if (signingKey.Length > 0)
            {
                Assert.DoesNotContain(signingKey, error.ToString());
            }
            Assert.False(File.Exists(databasePath));
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task FileStartupBaselinesOnlyCompatibleLegacySchemas(bool compatible)
    {
        var directory = Directory.CreateTempSubdirectory("todo-schema-");
        var databasePath = Path.Combine(directory.FullName, "legacy.db");
        var connectionString = new SqliteConnectionStringBuilder
        {
            DataSource = databasePath, ForeignKeys = true, Pooling = false
        }.ConnectionString;
        var options = new DbContextOptionsBuilder<TodoDbContext>().UseSqlite(connectionString).Options;

        try
        {
            await using (var legacy = new TodoDbContext(options))
            {
                if (compatible)
                {
                    // Freeze this fixture at the schema shipped before migration tracking.
                    await legacy.Database.MigrateAsync("20261211132020_InitialSqlite", Cancellation);
                    await legacy.Database.ExecuteSqlRawAsync(
                        """DROP TABLE "__EFMigrationsHistory";""", Cancellation);
                    legacy.Todos.Add(new TodoItem { Title = "Legacy Todo", Username = "existing-owner" });
                    await legacy.SaveChangesAsync(Cancellation);
                }
                else
                {
                    await legacy.Database.ExecuteSqlRawAsync("CREATE TABLE unrelated (id INTEGER);", Cancellation);
                }
            }

            await using (var factory = new ApiFactory(databasePath))
            {
                if (compatible)
                {
                    using var client = factory.CreateClient();
                    using var ready = await client.GetAsync("/health/ready", Cancellation);
                    Assert.Equal(HttpStatusCode.OK, ready.StatusCode);
                }
                else
                {
                    var error = Assert.Throws<InvalidOperationException>(() => factory.CreateClient());
                    Assert.Contains("unrecognized schema", error.Message);
                }
            }

            await using var result = new TodoDbContext(options);
            var migrations = await result.Database.GetAppliedMigrationsAsync(Cancellation);
            if (compatible)
            {
                Assert.NotEmpty(migrations);
                Assert.Equal("Legacy Todo", (await result.Todos.SingleAsync(Cancellation)).Title);
            }
            else
            {
                Assert.Empty(migrations);
            }
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public async Task ConcurrentHostsKeepSameNamedAccountsTodosAndSessionsIndependent()
    {
        await using var first = new ApiFactory();
        using var firstOwner = await first.CreateUserClient("same-owner");
        await using (var second = new ApiFactory())
        {
            using var secondOwner = await second.CreateUserClient("same-owner");
            using var created = await firstOwner.PostAsJsonAsync("/api/todos", new { title = "first only" }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, created.StatusCode);
            Assert.Empty((await secondOwner.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!);
            secondOwner.DefaultRequestHeaders.Authorization = firstOwner.DefaultRequestHeaders.Authorization;
            using var denied = await secondOwner.GetAsync("/api/push/status", Cancellation);
            Assert.Equal(HttpStatusCode.Unauthorized, denied.StatusCode);
        }
        Assert.Single((await firstOwner.GetFromJsonAsync<List<TodoResponse>>("/api/todos", Cancellation))!);
    }
}
