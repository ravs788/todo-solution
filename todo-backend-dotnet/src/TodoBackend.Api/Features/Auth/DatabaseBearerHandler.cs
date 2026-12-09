using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using TodoBackend.Api.Data;

namespace TodoBackend.Api.Features.Auth;

public sealed class DatabaseBearerHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder,
    TokenService tokens,
    TodoDbContext database) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var header = Request.Headers.Authorization.ToString();
        if (!header.StartsWith("Bearer ", StringComparison.Ordinal))
        {
            return AuthenticateResult.NoResult();
        }

        try
        {
            var principal = tokens.Validate(header[7..]);
            var username = principal.FindFirst("sub")?.Value;
            var user = await database.Users.SingleOrDefaultAsync(item => item.Username == username,
                Context.RequestAborted);
            if (user is null || user.Status != "ACTIVE" || string.IsNullOrWhiteSpace(user.Role))
            {
                return AuthenticateResult.Fail("Account is unavailable.");
            }

            var identity = new ClaimsIdentity([
                new Claim("sub", user.Username!),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim("role", user.Role.ToUpperInvariant()),
                new Claim("status", user.Status)
            ], Scheme.Name, "sub", "role");
            return AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(identity), Scheme.Name));
        }
        catch (SecurityTokenException)
        {
            return AuthenticateResult.Fail("Invalid access token.");
        }
        catch (ArgumentException)
        {
            return AuthenticateResult.Fail("Invalid access token.");
        }
    }

    protected override Task HandleChallengeAsync(AuthenticationProperties properties)
    {
        Response.StatusCode = Request.Path.StartsWithSegments("/api/push")
            ? StatusCodes.Status401Unauthorized
            : StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    }
}
