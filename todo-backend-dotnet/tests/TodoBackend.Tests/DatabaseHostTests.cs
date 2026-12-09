using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using Xunit;

namespace TodoBackend.Tests;

public sealed class DatabaseHostTests
{
    [Fact]
    public async Task DataSurvivesAcrossScopesInOneHost()
    {
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();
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

    [Fact]
    public async Task NewHostStartsWithEmptyDatabase()
    {
        await using (var first = new WebApplicationFactory<Program>())
        {
            using var client = first.CreateClient();
            await using var scope = first.Services.CreateAsyncScope();
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            database.Users.Add(new AppUser { Username = "first-host" });
            await database.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        await using var second = new WebApplicationFactory<Program>();
        using var secondClient = second.CreateClient();
        await using var secondScope = second.Services.CreateAsyncScope();
        var secondDatabase = secondScope.ServiceProvider.GetRequiredService<TodoDbContext>();
        Assert.Empty(await secondDatabase.Users.ToListAsync(TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task RequestScopesOwnSeparateConnectionsToSameDatabase()
    {
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();
        await using var first = factory.Services.CreateAsyncScope();
        await using var second = factory.Services.CreateAsyncScope();
        var firstDatabase = first.ServiceProvider.GetRequiredService<TodoDbContext>();
        var secondDatabase = second.ServiceProvider.GetRequiredService<TodoDbContext>();

        Assert.NotSame(firstDatabase.Database.GetDbConnection(), secondDatabase.Database.GetDbConnection());
        Assert.Equal(firstDatabase.Database.GetConnectionString(), secondDatabase.Database.GetConnectionString());
    }

    [Fact]
    public async Task IndependentHostsDoNotShareData()
    {
        await using var first = new WebApplicationFactory<Program>();
        await using var second = new WebApplicationFactory<Program>();
        using var firstClient = first.CreateClient();
        using var secondClient = second.CreateClient();
        await using var firstScope = first.Services.CreateAsyncScope();
        await using var secondScope = second.Services.CreateAsyncScope();
        var firstDatabase = firstScope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var secondDatabase = secondScope.ServiceProvider.GetRequiredService<TodoDbContext>();
        firstDatabase.Users.Add(new AppUser { Username = "isolated" });
        await firstDatabase.SaveChangesAsync(TestContext.Current.CancellationToken);

        Assert.Empty(await secondDatabase.Users.ToListAsync(TestContext.Current.CancellationToken));
    }
}
