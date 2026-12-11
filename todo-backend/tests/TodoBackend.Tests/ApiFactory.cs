using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using WebPush;
using Xunit;

namespace TodoBackend.Tests;

public sealed class ApiFactory(string? databaseFilePath = null, string? jwtSigningKey = null,
    VapidDetails? vapid = null) : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment(databaseFilePath is null ? "Testing" : "Development");
        builder.ConfigureAppConfiguration((context, configuration) =>
            configuration.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Reminders:Enabled"] = "false",
                ["Database:FilePath"] = databaseFilePath,
                ["Authentication:JwtSigningKey"] = jwtSigningKey,
                ["Vapid:PublicKey"] = vapid?.PublicKey,
                ["Vapid:PrivateKey"] = vapid?.PrivateKey,
                ["Vapid:Subject"] = vapid?.Subject,
                ["DevelopmentData:Enabled"] = "false",
                ["DevelopmentAdmin:Username"] = null,
                ["DevelopmentAdmin:Password"] = null,
                ["BootstrapAdmin:Username"] = null,
                ["BootstrapAdmin:Password"] = null
            }));
    }

    public async Task<HttpClient> CreateUserClient(string username, string role = "USER")
    {
        var client = CreateClient();
        using var registration = await client.PostAsJsonAsync("/api/auth/register",
            new { username, password = "synthetic-password" }, TestContext.Current.CancellationToken);
        Assert.Equal(System.Net.HttpStatusCode.Created, registration.StatusCode);
        await using (var scope = Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            var user = await database.Users.SingleAsync(item => item.Username == username,
                TestContext.Current.CancellationToken);
            user.Status = "ACTIVE";
            user.Role = role;
            await database.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        using var login = await client.PostAsJsonAsync("/api/auth/login",
            new { username, password = "synthetic-password" }, TestContext.Current.CancellationToken);
        Assert.Equal(System.Net.HttpStatusCode.OK, login.StatusCode);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer",
            await login.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        return client;
    }
}
