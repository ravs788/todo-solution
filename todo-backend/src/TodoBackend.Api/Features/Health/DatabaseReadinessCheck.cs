using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using TodoBackend.Api.Data;

namespace TodoBackend.Api.Features.Health;

public sealed class DatabaseReadinessCheck(TodoDbContext database) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        // Query an application table so a connection to an empty SQLite database is not ready.
        await database.Users.AnyAsync(cancellationToken);
        return HealthCheckResult.Healthy();
    }
}
