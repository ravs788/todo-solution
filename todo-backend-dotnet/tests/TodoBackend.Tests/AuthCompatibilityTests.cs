using System.Text.Json;
using Microsoft.IdentityModel.Tokens;
using TodoBackend.Api.Features.Auth;
using Xunit;

namespace TodoBackend.Tests;

public sealed class AuthCompatibilityTests
{
    private static JsonDocument ReadFixtures() =>
        JsonDocument.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Fixtures/auth-compatibility.json")));

    [Fact]
    public void BcryptPrefixesAndUnicodePasswordsVerify()
    {
        using var fixture = ReadFixtures();
        var passwords = new PasswordService();
        foreach (var item in fixture.RootElement.GetProperty("passwords").EnumerateArray())
        {
            Assert.True(passwords.Verify(item.GetProperty("password").GetString()!, item.GetProperty("hash").GetString()!));
            Assert.False(passwords.Verify("wrong-password", item.GetProperty("hash").GetString()!));
        }
    }

    [Fact]
    public void NewPasswordHashesVerifyAndRejectOverlongInputs()
    {
        var passwords = new PasswordService();
        var hash = passwords.Hash("synthetic-password");
        Assert.True(passwords.Verify("synthetic-password", hash));
        Assert.False(passwords.Verify("wrong", hash));
        Assert.False(passwords.Verify("input", "invalid-hash"));
        Assert.Throws<ArgumentException>(() => passwords.Hash(new string('a', 73)));
        Assert.Throws<ArgumentException>(() => passwords.Hash(new string('é', 37)));
    }

    [Fact]
    public void Hs512TokenUsesBase64KeyBytesAndUnmappedClaims()
    {
        using var fixture = ReadFixtures();
        var service = new TokenService(fixture.RootElement.GetProperty("base64Key").GetString()!,
            TimeProvider.System, TimeSpan.FromMinutes(30));

        var principal = service.Validate(fixture.RootElement.GetProperty("token").GetString()!);

        Assert.Equal("fixture-user", principal.Identity!.Name);
        Assert.True(principal.IsInRole("USER"));
        Assert.Equal("ACTIVE", principal.FindFirst("status")!.Value);
    }

    [Fact]
    public void IssuedTokenRoundTripsAndRejectsWrongKeyAndExpiredToken()
    {
        using var fixture = ReadFixtures();
        var key = fixture.RootElement.GetProperty("base64Key").GetString()!;
        var service = new TokenService(key, TimeProvider.System, TimeSpan.FromMinutes(30));
        var token = service.Issue("roundtrip", "admin", "active");
        Assert.Equal("roundtrip", service.Validate(token).Identity!.Name);
        Assert.True(service.Validate(token).IsInRole("ADMIN"));
        Assert.ThrowsAny<ArgumentException>(() => service.Validate("malformed-token"));
        var other = new TokenService(Convert.ToBase64String(new byte[64]), TimeProvider.System, TimeSpan.FromMinutes(30));
        Assert.ThrowsAny<SecurityTokenException>(() => other.Validate(token));
        var expired = new TokenService(key, new FixedClock(), TimeSpan.FromSeconds(1)).Issue("expired", "USER", "ACTIVE");
        Assert.ThrowsAny<SecurityTokenException>(() => service.Validate(expired));
    }

    [Fact]
    public void InvalidSigningKeysAreRejected()
    {
        Assert.Throws<ArgumentException>(() => new TokenService(
            Convert.ToBase64String(new byte[8]), TimeProvider.System, TimeSpan.FromMinutes(1)));
        Assert.Throws<FormatException>(() => new TokenService(
            "invalid", TimeProvider.System, TimeSpan.FromMinutes(1)));
    }

    private sealed class FixedClock : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => new(2000, 1, 1, 0, 0, 0, TimeSpan.Zero);
    }
}
