using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using Xunit;

namespace TodoBackend.Tests;

public sealed class AdminHttpTests
{
    private CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData("/api/admin/all-users")]
    [InlineData("/api/admin/pending-users")]
    public async Task ListsRequireAdminAndOmitPasswords(string path)
    {
        await using var factory = new ApiFactory();
        using var anonymous = factory.CreateClient();
        using var regular = await factory.CreateUserClient("regular");
        using var admin = await factory.CreateUserClient("admin", "ADMIN");
        using var registered = await anonymous.PostAsJsonAsync("/api/auth/register",
            new { username = "pending", password = "synthetic-password" }, Cancellation);
        using var anonymousResponse = await anonymous.GetAsync(path, Cancellation);
        using var regularResponse = await regular.GetAsync(path, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, anonymousResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, regularResponse.StatusCode);
        using var allowed = await admin.GetAsync(path, Cancellation);
        Assert.Equal(HttpStatusCode.OK, allowed.StatusCode);
        using var document = JsonDocument.Parse(await allowed.Content.ReadAsStringAsync(Cancellation));
        Assert.NotEmpty(document.RootElement.EnumerateArray());
        foreach (var user in document.RootElement.EnumerateArray())
        {
            Assert.False(user.TryGetProperty("password", out _));
            Assert.True(user.TryGetProperty("username", out _));
            if (path.EndsWith("pending-users", StringComparison.Ordinal))
            {
                Assert.Equal("PENDING", user.GetProperty("status").GetString());
            }
        }
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task BothApprovalRoutesEnforceRoleAndPersistApproval(bool byId)
    {
        await using var factory = new ApiFactory();
        using var anonymous = factory.CreateClient();
        using var regular = await factory.CreateUserClient("regular");
        using var admin = await factory.CreateUserClient("admin", "ADMIN");
        using var registered = await anonymous.PostAsJsonAsync("/api/auth/register",
            new { username = "pending", password = "synthetic-password" }, Cancellation);
        long id;
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            id = await scope.ServiceProvider.GetRequiredService<TodoDbContext>().Users
                .Where(user => user.Username == "pending").Select(user => user.Id).SingleAsync(Cancellation);
        }

        var path = byId ? $"/api/admin/approve-user/{id}" : "/api/auth/approve/pending";
        using var deniedAnonymous = await anonymous.PostAsync(path, null, Cancellation);
        using var deniedRegular = await regular.PostAsync(path, null, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, deniedAnonymous.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, deniedRegular.StatusCode);
        using var beforeApproval = await anonymous.PostAsJsonAsync("/api/auth/login",
            new { username = "pending", password = "synthetic-password" }, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, beforeApproval.StatusCode);
        using var approved = await admin.PostAsync(path, null, Cancellation);
        Assert.Equal(HttpStatusCode.OK, approved.StatusCode);
        using var login = await anonymous.PostAsJsonAsync("/api/auth/login",
            new { username = "pending", password = "synthetic-password" }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        using var repeated = await admin.PostAsync(path, null, Cancellation);
        Assert.Equal(byId ? HttpStatusCode.OK : HttpStatusCode.Conflict, repeated.StatusCode);
    }

    [Theory]
    [InlineData("/api/admin/approve-user/999999")]
    [InlineData("/api/auth/approve/unknown")]
    public async Task UnknownApprovalTargetsReturnNotFound(string path)
    {
        await using var factory = new ApiFactory();
        using var admin = await factory.CreateUserClient("admin", "ADMIN");
        using var response = await admin.PostAsync(path, null, Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task RoleAndStatusChangesOverrideOldTokenClaims()
    {
        await using var factory = new ApiFactory();
        using var admin = await factory.CreateUserClient("admin", "ADMIN");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            var user = await database.Users.SingleAsync(Cancellation);
            user.Role = "USER";
            await database.SaveChangesAsync(Cancellation);
        }

        using var demoted = await admin.GetAsync("/api/admin/all-users", Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, demoted.StatusCode);
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            var user = await database.Users.SingleAsync(Cancellation);
            user.Role = "ADMIN";
            user.Status = "PENDING";
            await database.SaveChangesAsync(Cancellation);
        }

        using var inactive = await admin.GetAsync("/api/admin/all-users", Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, inactive.StatusCode);
    }
}
