using System.Text;

namespace TodoBackend.Api.Features.Auth;

public sealed class PasswordService
{
    public string Hash(string password)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(password);
        if (Encoding.UTF8.GetByteCount(password) > 72)
        {
            throw new ArgumentException("Password must be at most 72 UTF-8 bytes.", nameof(password));
        }

        return BCrypt.Net.BCrypt.HashPassword(password, workFactor: 10);
    }

    public bool Verify(string password, string hash)
    {
        try
        {
            return BCrypt.Net.BCrypt.Verify(password, hash);
        }
        catch (BCrypt.Net.SaltParseException)
        {
            return false;
        }
        catch (ArgumentException)
        {
            return false;
        }
    }
}
