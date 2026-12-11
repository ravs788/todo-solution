using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using TodoBackend.Api.Features.Auth;
using Xunit;

namespace TodoBackend.Tests;

public sealed class AuthHttpTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task RegistrationPersistsPendingUserAndRejectsDuplicates()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        var request = new { username = "registered", password = "synthetic-password" };

        using var response = await client.PostAsJsonAsync("/api/auth/register", request, Cancellation);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        using var duplicate = await client.PostAsJsonAsync("/api/auth/register", request, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
        using var denied = await client.PostAsJsonAsync("/api/auth/login", request, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, denied.StatusCode);

        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var user = await database.Users.SingleAsync(Cancellation);
        Assert.Equal("PENDING", user.Status);
        Assert.Equal("USER", user.Role);
        Assert.NotEqual(request.password, user.Password);
        Assert.True(scope.ServiceProvider.GetRequiredService<PasswordService>().Verify(request.password, user.Password!));
    }

    [Theory]
    [InlineData(null, "password")]
    [InlineData(" ", "password")]
    [InlineData("user", null)]
    [InlineData("user", " ")]
    public async Task RegistrationRejectsMissingCredentials(string? username, string? password)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/auth/register", new { username, password }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task LoginReturnsRawTokenWithLegacyClaims()
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("active");

        var token = client.DefaultRequestHeaders.Authorization!.Parameter!;
        var principal = factory.Services.GetRequiredService<TokenService>().Validate(token);
        Assert.Equal("active", principal.Identity!.Name);
        Assert.True(principal.IsInRole("USER"));
        Assert.Equal("ACTIVE", principal.FindFirst("status")!.Value);
    }

    [Theory]
    [InlineData("missing", "password")]
    [InlineData("active", "wrong")]
    public async Task LoginRejectsUnknownUsersAndWrongPasswords(string username, string password)
    {
        await using var factory = new ApiFactory();
        using var client = await factory.CreateUserClient("active");
        using var response = await client.PostAsJsonAsync("/api/auth/login", new { username, password }, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData(null, "synthetic-password")]
    [InlineData(" ", "synthetic-password")]
    [InlineData("active", null)]
    [InlineData("active", "")]
    public async Task LoginRejectsBlankCredentials(string? username, string? password)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/auth/login", new { username, password }, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal("Invalid username or password", await response.Content.ReadAsStringAsync(Cancellation));
    }

    [Fact]
    public async Task RegistrationRejectsOverlongPasswordWithoutCreatingAccount()
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/auth/register",
            new { username = "long", password = new string('a', 73) }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        await using var scope = factory.Services.CreateAsyncScope();
        Assert.Empty(await scope.ServiceProvider.GetRequiredService<TodoDbContext>().Users.ToListAsync(Cancellation));
    }

    [Theory]
    [InlineData("Development", true)]
    [InlineData("Production", false)]
    public async Task ExplicitAdminProvisioningIsDevelopmentOnly(string environment, bool expected)
    {
        await using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((context, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["BootstrapAdmin:Username"] = environment == "Production" ? "approval-administrator" : null,
                    ["BootstrapAdmin:Password"] = environment == "Production" ? "synthetic-approval-password" : null,
                    ["DevelopmentAdmin:Username"] = "local-admin",
                    ["DevelopmentAdmin:Password"] = "synthetic-password"
                }));
        });
        using var client = factory.CreateClient();
        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        Assert.Equal(expected, await database.Users.AnyAsync(user => user.Username == "local-admin", Cancellation));
    }
}
