using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;

namespace TodoBackend.Api.Features.Auth;

public sealed class TokenService
{
    private readonly SymmetricSecurityKey key;
    private readonly TimeProvider clock;
    private readonly TimeSpan lifetime;

    public TokenService(string base64Key, TimeProvider clock, TimeSpan lifetime)
    {
        var bytes = Convert.FromBase64String(base64Key);
        if (bytes.Length < 64)
        {
            throw new ArgumentException("HS512 signing key must contain at least 64 bytes.", nameof(base64Key));
        }
        if (lifetime <= TimeSpan.Zero)
        {
            throw new ArgumentOutOfRangeException(nameof(lifetime));
        }

        key = new SymmetricSecurityKey(bytes);
        this.clock = clock;
        this.lifetime = lifetime;
    }

    public string Issue(string username, string role, string status)
    {
        var now = clock.GetUtcNow().UtcDateTime;
        var token = new JwtSecurityToken(
            claims: [
                new Claim("sub", username),
                new Claim("role", role.ToUpperInvariant()),
                new Claim("status", status.ToUpperInvariant()),
                new Claim("iat", new DateTimeOffset(now).ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64)
            ],
            expires: now.Add(lifetime),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha512));
        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public ClaimsPrincipal Validate(string token)
    {
        var handler = new JwtSecurityTokenHandler { MapInboundClaims = false };
        return handler.ValidateToken(token, new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = key,
            ValidAlgorithms = [SecurityAlgorithms.HmacSha512],
            RequireExpirationTime = true,
            RequireSignedTokens = true,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = "sub",
            RoleClaimType = "role",
            LifetimeValidator = (notBefore, expires, securityToken, parameters) =>
                expires.HasValue && expires.Value > clock.GetUtcNow().UtcDateTime &&
                (!notBefore.HasValue || notBefore.Value <= clock.GetUtcNow().UtcDateTime)
        }, out _);
    }
}
