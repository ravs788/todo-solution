using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using TodoBackend.Api.Configuration;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Auth;

namespace TodoBackend.Api.Data;

public sealed class BootstrapAdminSeeder(TodoDbContext database, PasswordService passwords,
    IOptions<BootstrapAdminOptions> options)
{
    public async Task Seed(CancellationToken cancellationToken = default)
    {
        var settings = options.Value;
        if (string.IsNullOrWhiteSpace(settings.Username)) return;

        var existing = await database.Users.SingleOrDefaultAsync(
            user => user.Username == settings.Username, cancellationToken);
        if (existing is not null)
        {
            if (existing.Role != "ADMIN" || existing.Status != "ACTIVE")
            {
                throw new InvalidOperationException(
                    "BootstrapAdmin username belongs to an account that is not an ACTIVE ADMIN. " +
                    "Choose a different bootstrap username; no account was changed.");
            }
            return;
        }

        database.Users.Add(new AppUser
        {
            Username = settings.Username,
            Password = passwords.Hash(settings.Password!),
            Role = "ADMIN",
            Status = "ACTIVE"
        });
        await database.SaveChangesAsync(cancellationToken);
    }
}
