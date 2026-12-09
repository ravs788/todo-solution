using System.Net;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using Xunit;

namespace TodoBackend.Tests;

public sealed class DatabaseHostTests
{
    [Theory]
    [InlineData("Development", true, true)]
    [InlineData("Development", false, false)]
    [InlineData("Production", true, false)]
    public async Task SchemaInitializationRequiresDevelopmentAndExplicitOptIn(
        string environment, bool initializeSchema, bool shouldCreate)
    {
        var directory = Directory.CreateTempSubdirectory("todo-c04-");
        var path = Path.Combine(directory.FullName, "test.db");
        try
        {
            using (var factory = CreateFactory(environment, new SqliteConnectionStringBuilder
            {
                DataSource = path,
                Pooling = false
            }.ConnectionString, initializeSchema))
            {
                using var client = factory.CreateClient();
                using var response = await client.GetAsync("/health/live", TestContext.Current.CancellationToken);

                Assert.Equal(HttpStatusCode.OK, response.StatusCode);
                Assert.Equal(shouldCreate, File.Exists(path));
                if (shouldCreate)
                {
                    await using (var scope = factory.Services.CreateAsyncScope())
                    {
                        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
                        database.Users.Add(new AppUser { Username = "persisted" });
                        await database.SaveChangesAsync(TestContext.Current.CancellationToken);
                    }

                    await using var readScope = factory.Services.CreateAsyncScope();
                    var reader = readScope.ServiceProvider.GetRequiredService<TodoDbContext>();
                    Assert.Equal("persisted", (await reader.Users.SingleAsync(
                        TestContext.Current.CancellationToken)).Username);
                }
            }
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Theory]
    [InlineData("")]
    [InlineData("Data Source=   ")]
    [InlineData("Unsupported=secret-value")]
    public void InvalidDatabaseSettingsPreventStartupWithoutEchoingConnectionString(string connectionString)
    {
        using var factory = CreateFactory("Production", connectionString, false);

        var exception = Assert.Throws<OptionsValidationException>(() => factory.CreateClient());

        Assert.DoesNotContain("secret-value", exception.Message);
    }

    private static WebApplicationFactory<Program> CreateFactory(
        string environment, string connectionString, bool initializeSchema) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((context, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Database:ConnectionString"] = connectionString,
                    ["Database:InitializeSchema"] = initializeSchema.ToString()
                }));
        });
}
