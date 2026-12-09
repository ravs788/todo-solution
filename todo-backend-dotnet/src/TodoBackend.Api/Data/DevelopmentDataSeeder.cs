using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Auth;

namespace TodoBackend.Api.Data;

public sealed class DevelopmentDataSeeder(TodoDbContext database, PasswordService passwords)
{
    // Public development fixtures matching the Java DefaultUserConfig.
    public async Task Seed(CancellationToken cancellationToken = default)
    {
        await CreateIfMissing("admin", "password", "ADMIN", cancellationToken);
        await CreateIfMissing("testuser262501", "password123", "USER", cancellationToken);
    }

    private async Task CreateIfMissing(string username, string password, string role,
        CancellationToken cancellationToken)
    {
        if (await database.Users.AnyAsync(user => user.Username == username, cancellationToken))
        {
            return;
        }

        database.Users.Add(new AppUser
        {
            Username = username,
            Password = passwords.Hash(password),
            Role = role,
            Status = "ACTIVE"
        });
        await database.SaveChangesAsync(cancellationToken);
    }
}
