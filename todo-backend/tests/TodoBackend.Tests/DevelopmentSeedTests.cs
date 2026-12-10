using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Features.Auth;
using Xunit;

namespace TodoBackend.Tests;

public sealed class DevelopmentSeedTests
{
    [Theory]
    [InlineData("Development", true, 2)]
    [InlineData("Development", false, 0)]
    [InlineData("Production", true, 1)]
    public async Task PublicFixturesRequireExplicitDevelopmentOptIn(string environment, bool enabled, int expected)
    {
        await using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((context, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["DevelopmentData:Enabled"] = enabled.ToString(),
                    ["BootstrapAdmin:Username"] = environment == "Production" ? "seed-boundary-administrator" : null,
                    ["BootstrapAdmin:Password"] = environment == "Production" ? "synthetic-seed-boundary-password" : null,
                    ["DevelopmentAdmin:Username"] = null,
                    ["DevelopmentAdmin:Password"] = null,
                    ["Reminders:Enabled"] = "false"
                }));
        });
        using var client = factory.CreateClient();
        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var users = await database.Users.OrderBy(user => user.Id).ToListAsync(TestContext.Current.CancellationToken);
        Assert.Equal(expected, users.Count);
        if (environment == "Production")
        {
            var admin = Assert.Single(users);
            Assert.Equal("seed-boundary-administrator", admin.Username);
            Assert.Equal("ADMIN", admin.Role);
            Assert.Equal("ACTIVE", admin.Status);
        }
        else if (expected > 0)
        {
            var passwords = scope.ServiceProvider.GetRequiredService<PasswordService>();
            Assert.Equal("admin", users[0].Username);
            Assert.Equal("ADMIN", users[0].Role);
            Assert.Equal("ACTIVE", users[0].Status);
            Assert.True(passwords.Verify("password", users[0].Password!));
            Assert.Equal("active-task-owner", users[1].Username);
            Assert.Equal("USER", users[1].Role);
            Assert.Equal("ACTIVE", users[1].Status);
            Assert.True(passwords.Verify("password123", users[1].Password!));
        }
    }

    [Fact]
    public async Task RepeatedSeedingPreservesExistingCredentialsRoleAndStatus()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        await using var scope = factory.Services.CreateAsyncScope();
        var seeder = scope.ServiceProvider.GetRequiredService<DevelopmentDataSeeder>();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        await seeder.Seed(TestContext.Current.CancellationToken);
        var admin = await database.Users.SingleAsync(user => user.Username == "admin",
            TestContext.Current.CancellationToken);
        admin.Password = "existing-hash";
        admin.Role = "USER";
        admin.Status = "PENDING";
        await database.SaveChangesAsync(TestContext.Current.CancellationToken);

        await seeder.Seed(TestContext.Current.CancellationToken);
        database.ChangeTracker.Clear();
        var saved = await database.Users.SingleAsync(user => user.Username == "admin",
            TestContext.Current.CancellationToken);
        Assert.Equal("existing-hash", saved.Password);
        Assert.Equal("USER", saved.Role);
        Assert.Equal("PENDING", saved.Status);
        Assert.Equal(2, await database.Users.CountAsync(TestContext.Current.CancellationToken));
    }
}
