using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Configuration;
using TodoBackend.Api.Features.Todos;
using WebPush;
using Xunit;

namespace TodoBackend.Tests;

public sealed class ProductionDatabaseTests : IDisposable
{
    private const string Admin = "production-storage-owner";
    private const string Password = "synthetic-production-storage-password";
    private readonly DirectoryInfo directory = Directory.CreateTempSubdirectory("todo-production-storage-");
    private string DatabasePath => Path.Combine(directory.FullName, "todos.db");
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task ProductionHostsPreserveDataAndSessionsAndRejectDevelopmentAccess(bool enableReminders)
    {
        var signingKey = NewSigningKey();
        var vapid = enableReminders ? VapidHelper.GenerateVapidKeys() : null;
        if (vapid is not null) vapid.Subject = "mailto:test@example.invalid";
        string token;
        int todoId;
        await using (var first = ProductionHost(signingKey, enableReminders, vapid))
        {
            using var client = first.CreateClient();
            using var publicFixture = await client.PostAsJsonAsync("/api/auth/login",
                new { username = "active-task-owner", password = "password123" }, Cancellation);
            Assert.Equal(HttpStatusCode.Unauthorized, publicFixture.StatusCode);
            using var login = await client.PostAsJsonAsync("/api/auth/login",
                new { username = Admin, password = Password }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, login.StatusCode);
            token = await login.Content.ReadAsStringAsync(Cancellation);
            client.DefaultRequestHeaders.Authorization = new("Bearer", token);
            using var created = await client.PostAsJsonAsync("/api/todos",
                new { title = "Production restart witness", tags = new[] { "durable" } }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, created.StatusCode);
            todoId = Assert.IsType<TodoResponse>(
                await created.Content.ReadFromJsonAsync<TodoResponse>(Cancellation)).Id;
        }

        await using (var second = ProductionHost(signingKey, enableReminders, vapid))
        {
            using var client = second.CreateClient();
            client.DefaultRequestHeaders.Authorization = new("Bearer", token);
            var saved = Assert.IsType<TodoResponse>(
                await client.GetFromJsonAsync<TodoResponse>($"/api/todos/{todoId}", Cancellation));
            Assert.Equal("Production restart witness", saved.Title);
            Assert.Equal("durable", Assert.Single(saved.Tags).Name);
            if (vapid is not null)
            {
                var announced = await client.GetFromJsonAsync<Dictionary<string, string>>(
                    "/api/push/public-key", Cancellation);
                Assert.Equal(vapid.PublicKey, announced!["publicKey"]);
            }
        }

        await using var development = new ApiFactory(DatabasePath);
        var refusal = Assert.Throws<InvalidOperationException>(() => development.CreateClient());
        Assert.Contains("different environment", refusal.Message);
    }

    [Theory]
    [InlineData(true, "different environment")]
    [InlineData(false, "initialized by this application in Production")]
    public async Task ProductionRefusesSeededDevelopmentFiles(bool marked, string message)
    {
        await using (var development = new ApiFactory(DatabasePath).WithWebHostBuilder(builder =>
        {
            builder.ConfigureAppConfiguration((_, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["DevelopmentData:Enabled"] = "true"
                }));
        }))
        {
            using var client = development.CreateClient();
            using var health = await client.GetAsync("/health/ready", Cancellation);
            Assert.Equal(HttpStatusCode.OK, health.StatusCode);
        }

        if (!marked)
        {
            await using var connection = new SqliteConnection(new SqliteConnectionStringBuilder
            {
                DataSource = DatabasePath, Pooling = false
            }.ConnectionString);
            await connection.OpenAsync(Cancellation);
            await using var command = connection.CreateCommand();
            command.CommandText = "PRAGMA application_id = 0;";
            await command.ExecuteNonQueryAsync(Cancellation);
        }

        await using var production = ProductionHost(NewSigningKey());
        var refusal = Assert.Throws<InvalidOperationException>(() => production.CreateClient());
        Assert.Contains(message, refusal.Message);
    }

    [Theory]
    [InlineData(false, false, "Authentication:JwtSigningKey")]
    [InlineData(true, true, "Vapid:PublicKey")]
    public async Task MissingProductionKeysFailBeforeCreatingFile(bool configureJwt, bool enableReminders, string required)
    {
        await using var production = ProductionHost(configureJwt ? NewSigningKey() : null, enableReminders);
        var refusal = Assert.Throws<InvalidOperationException>(() => production.CreateClient());
        Assert.Contains(required, refusal.Message);
        Assert.False(File.Exists(DatabasePath));
    }

    private static string NewSigningKey() => Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

    private WebApplicationFactory<Program> ProductionHost(string? signingKey, bool enableReminders = false,
        VapidDetails? vapid = null) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Production");
            builder.ConfigureAppConfiguration((_, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Database:FilePath"] = DatabasePath,
                    ["Authentication:JwtSigningKey"] = signingKey,
                    ["BootstrapAdmin:Username"] = Admin,
                    ["BootstrapAdmin:Password"] = Password,
                    ["DevelopmentData:Enabled"] = "true",
                    ["Reminders:Enabled"] = enableReminders.ToString(),
                    ["Vapid:PublicKey"] = vapid?.PublicKey,
                    ["Vapid:PrivateKey"] = vapid?.PrivateKey,
                    ["Vapid:Subject"] = vapid?.Subject
                }));
        });

    public void Dispose() => directory.Delete(recursive: true);
}
