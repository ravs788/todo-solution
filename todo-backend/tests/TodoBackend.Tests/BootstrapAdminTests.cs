using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using TodoBackend.Api.Configuration;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Auth;
using Xunit;

namespace TodoBackend.Tests;

public sealed class BootstrapAdminTests
{
    private const string AdminName = "bootstrap-approval-administrator";
    private const string AdminPassword = "synthetic-bootstrap-password";
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData("Production")]
    [InlineData("Development")]
    public async Task ConfiguredAdminIsHashedActiveAndCanApproveAnApplicant(string environment)
    {
        await using var factory = CreateFactory(environment);
        using var client = factory.CreateClient();
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var admin = await scope.ServiceProvider.GetRequiredService<TodoDbContext>().Users.SingleAsync(Cancellation);
            Assert.Equal(AdminName, admin.Username);
            Assert.Equal("ADMIN", admin.Role);
            Assert.Equal("ACTIVE", admin.Status);
            Assert.NotEqual(AdminPassword, admin.Password);
            Assert.True(scope.ServiceProvider.GetRequiredService<PasswordService>().Verify(AdminPassword, admin.Password!));
        }
        using var registration = await client.PostAsJsonAsync("/api/auth/register",
            new { username = "pending-release-applicant", password = "synthetic-applicant-password" }, Cancellation);
        Assert.Equal(HttpStatusCode.Created, registration.StatusCode);
        using var pendingLogin = await client.PostAsJsonAsync("/api/auth/login",
            new { username = "pending-release-applicant", password = "synthetic-applicant-password" }, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, pendingLogin.StatusCode);
        using var login = await client.PostAsJsonAsync("/api/auth/login", new { username = AdminName, password = AdminPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", await login.Content.ReadAsStringAsync(Cancellation));
        using var approved = await client.PostAsync("/api/auth/approve/pending-release-applicant", null, Cancellation);
        Assert.Equal(HttpStatusCode.OK, approved.StatusCode);
        using var activeLogin = await client.PostAsJsonAsync("/api/auth/login",
            new { username = "pending-release-applicant", password = "synthetic-applicant-password" }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, activeLogin.StatusCode);
    }

    [Theory]
    [InlineData("Production", null, null)]
    [InlineData("Production", AdminName, null)]
    [InlineData("Production", null, AdminPassword)]
    [InlineData("Production", " ", " ")]
    [InlineData("Development", AdminName, null)]
    [InlineData("Development", null, AdminPassword)]
    [InlineData("Production", AdminName, "too-short")]
    [InlineData("Production", " padded-admin ", AdminPassword)]
    public void MissingPartialOrInvalidConfigurationStopsStartupWithoutLeakingValues(string environment, string? username, string? password)
    {
        using var factory = CreateFactory(environment, username, password);
        var error = Assert.Throws<OptionsValidationException>(() => factory.CreateClient());
        Assert.Contains("BootstrapAdmin", error.Message);
        if (!string.IsNullOrWhiteSpace(password)) Assert.DoesNotContain(password, error.ToString());
    }

    [Theory]
    [InlineData(36, true)]
    [InlineData(37, false)]
    public async Task PasswordLimitUsesUtf8BytesRatherThanCharacterCount(int characters, bool valid)
    {
        var password = new string('é', characters);
        await using var factory = CreateFactory("Production", AdminName, password);
        if (!valid)
        {
            var error = Assert.Throws<OptionsValidationException>(() => factory.CreateClient());
            Assert.Contains("72 UTF-8 bytes", error.Message);
            Assert.DoesNotContain(password, error.ToString());
            return;
        }
        using var client = factory.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/auth/login", new { username = AdminName, password }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("ADMIN", "ACTIVE", false)]
    [InlineData("USER", "ACTIVE", true)]
    [InlineData("ADMIN", "INACTIVE", true)]
    [InlineData("ADMIN", "PENDING", true)]
    public async Task RepeatedBootstrapPreservesExistingPasswordRoleAndStatus(string role, string status, bool conflict)
    {
        await using var factory = new ApiFactory();
        using var client = factory.CreateClient();
        await using var scope = factory.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var passwords = scope.ServiceProvider.GetRequiredService<PasswordService>();
        var originalHash = passwords.Hash("original-bootstrap-password");
        database.Users.Add(new AppUser { Username = AdminName, Password = originalHash, Role = role, Status = status });
        await database.SaveChangesAsync(Cancellation);
        var seeder = new BootstrapAdminSeeder(database, passwords, Options.Create(new BootstrapAdminOptions { Username = AdminName, Password = AdminPassword }));
        for (var attempt = 0; attempt < 2; attempt++)
        {
            if (conflict)
            {
                var error = await Assert.ThrowsAsync<InvalidOperationException>(() => seeder.Seed(Cancellation));
                Assert.Contains("no account was changed", error.Message);
                Assert.DoesNotContain(AdminPassword, error.Message);
            }
            else await seeder.Seed(Cancellation);
        }
        database.ChangeTracker.Clear();
        var saved = await database.Users.SingleAsync(Cancellation);
        Assert.Equal(originalHash, saved.Password);
        Assert.True(passwords.Verify("original-bootstrap-password", saved.Password!));
        Assert.False(passwords.Verify(AdminPassword, saved.Password!));
        Assert.Equal(role, saved.Role);
        Assert.Equal(status, saved.Status);
    }

    [Fact]
    public async Task ConfiguredCredentialsTakePrecedenceOverPublicDevelopmentFixture()
    {
        await using var factory = CreateFactory("Development", "admin", AdminPassword, developmentData: true);
        using var client = factory.CreateClient();
        using var login = await client.PostAsJsonAsync("/api/auth/login", new { username = "admin", password = AdminPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        using var publicLogin = await client.PostAsJsonAsync("/api/auth/login", new { username = "admin", password = "password" }, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, publicLogin.StatusCode);
        await using var scope = factory.Services.CreateAsyncScope();
        Assert.Equal(2, await scope.ServiceProvider.GetRequiredService<TodoDbContext>().Users.CountAsync(Cancellation));
    }

    [Fact]
    public async Task NewInMemoryHostRecreatesOnlyItsConfiguredAdmin()
    {
        await using (var first = CreateFactory("Production"))
        {
            using var client = first.CreateClient();
            using var registration = await client.PostAsJsonAsync("/api/auth/register",
                new { username = "previous-host-applicant", password = "synthetic-applicant-password" }, Cancellation);
            Assert.Equal(HttpStatusCode.Created, registration.StatusCode);
        }
        await using var second = CreateFactory("Production");
        using var secondClient = second.CreateClient();
        await using var scope = second.Services.CreateAsyncScope();
        var users = await scope.ServiceProvider.GetRequiredService<TodoDbContext>().Users.ToListAsync(Cancellation);
        Assert.Equal(AdminName, Assert.Single(users).Username);
        using var login = await secondClient.PostAsJsonAsync("/api/auth/login", new { username = AdminName, password = AdminPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
    }

    private static WebApplicationFactory<Program> CreateFactory(string environment, string? username = AdminName,
        string? password = AdminPassword, bool developmentData = false) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((_, configuration) => configuration.AddInMemoryCollection(
                new Dictionary<string, string?>
                {
                    ["BootstrapAdmin:Username"] = username,
                    ["BootstrapAdmin:Password"] = password,
                    ["DevelopmentData:Enabled"] = developmentData.ToString(),
                    ["DevelopmentAdmin:Username"] = null,
                    ["DevelopmentAdmin:Password"] = null,
                    ["Reminders:Enabled"] = "false"
                }));
        });
}
