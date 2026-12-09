using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoBackend.Api.Data;
using Xunit;

namespace TodoBackend.Tests;

public sealed class RecoveryBoundaryTests
{
    [Theory]
    [InlineData("/api/auth/forgot-password")]
    [InlineData("/api/auth/reset-password")]
    public async Task DeferredRecoveryCannotChangeCredentialsOrApproveAnAccount(string route)
    {
        var cancellation = TestContext.Current.CancellationToken;
        await using var factory = new ApiFactory();
        using var anonymous = factory.CreateClient();
        using var registered = await anonymous.PostAsJsonAsync("/api/auth/register",
            new { username = "pending-recovery", password = "original-password" }, cancellation);
        Assert.Equal(HttpStatusCode.Created, registered.StatusCode);
        string originalHash;
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var database = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
            originalHash = (await database.Users.SingleAsync(cancellation)).Password!;
        }

        using var response = await anonymous.PostAsJsonAsync(route,
            new { username = "pending-recovery", newPassword = "unauthorized-change" }, cancellation);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await using var readScope = factory.Services.CreateAsyncScope();
        var reader = readScope.ServiceProvider.GetRequiredService<TodoDbContext>();
        var unchanged = await reader.Users.SingleAsync(cancellation);
        Assert.Equal(originalHash, unchanged.Password);
        Assert.Equal("PENDING", unchanged.Status);
        Assert.Equal("USER", unchanged.Role);
    }
}
