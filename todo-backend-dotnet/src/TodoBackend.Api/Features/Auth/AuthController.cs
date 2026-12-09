using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data;
using TodoBackend.Api.Data.Entities;

namespace TodoBackend.Api.Features.Auth;

public sealed record Credentials(string? Username, string? Password);

[ApiController]
[Route("api/auth")]
public sealed class AuthController(TodoDbContext database, PasswordService passwords, TokenService tokens) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(Credentials request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest("Username and password are required.");
        }

        if (await database.Users.AnyAsync(user => user.Username == request.Username, cancellationToken))
        {
            return Conflict("Username already exists");
        }

        string hash;
        try
        {
            hash = passwords.Hash(request.Password);
        }
        catch (ArgumentException)
        {
            return BadRequest("Password must be at most 72 UTF-8 bytes.");
        }

        database.Users.Add(new AppUser
        {
            Username = request.Username,
            Password = hash,
            Role = "USER",
            Status = "PENDING"
        });
        try
        {
            await database.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (
            exception.InnerException is SqliteException { SqliteExtendedErrorCode: 2067 })
        {
            return Conflict("Username already exists");
        }

        return StatusCode(201, "User registered successfully. Pending approval by admin.");
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(Credentials request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrEmpty(request.Password))
        {
            return Unauthorized("Invalid username or password");
        }

        var user = await database.Users.SingleOrDefaultAsync(
            item => item.Username == request.Username, cancellationToken);
        if (user?.Status != "ACTIVE" || user.Password is null || user.Role is null ||
            !passwords.Verify(request.Password, user.Password))
        {
            return Unauthorized("Invalid username or password");
        }

        return Content(tokens.Issue(user.Username!, user.Role, user.Status), "text/plain");
    }
}
