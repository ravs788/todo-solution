using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data.Entities;
using TodoBackend.Api.Features.Auth;

namespace TodoBackend.Api.Data;

public sealed class DevelopmentDataSeeder(TodoDbContext database, PasswordService passwords)
{
    // Public fixtures for explicitly enabled local development.
    public async Task Seed(CancellationToken cancellationToken = default)
    {
        using var resource = typeof(DevelopmentDataSeeder).Assembly
            .GetManifestResourceStream("TodoBackend.DevelopmentAccounts.json")
            ?? throw new InvalidOperationException("Missing public development account resource.");
        var accounts = JsonSerializer.Deserialize<Dictionary<string, SeedAccount>>(resource,
            new JsonSerializerOptions(JsonSerializerDefaults.Web))
            ?? throw new InvalidOperationException("Invalid public development account resource.");
        foreach (var account in accounts.Values)
        {
            await CreateIfMissing(account.Username, account.Password, account.Role, cancellationToken);
        }
    }

    private sealed record SeedAccount(string Username, string Password, string Role);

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
