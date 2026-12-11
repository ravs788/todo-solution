using System.Security.Cryptography;
using Microsoft.IdentityModel.Tokens;
using WebPush;

namespace TodoBackend.Api.Features.Push;

internal static class VapidIdentity
{
    public static VapidDetails Load(IConfiguration configuration)
    {
        var subject = configuration["Vapid:Subject"] ?? "mailto:developer@example.invalid";
        if (!Uri.TryCreate(subject, UriKind.Absolute, out var contact) ||
            !contact.IsWellFormedOriginalString() ||
            (contact.Scheme != Uri.UriSchemeMailto && contact.Scheme != Uri.UriSchemeHttps) ||
            string.IsNullOrEmpty(contact.Host))
        {
            throw new InvalidOperationException("Vapid:Subject must be a mailto address or an HTTPS URL.");
        }

        var publicKey = configuration["Vapid:PublicKey"];
        var privateKey = configuration["Vapid:PrivateKey"];
        if (publicKey is null && privateKey is null)
        {
            var generated = VapidHelper.GenerateVapidKeys();
            generated.Subject = subject;
            return generated;
        }
        if (publicKey is null || privateKey is null || !IsMatchingPair(publicKey, privateKey))
        {
            throw new InvalidOperationException(
                "Vapid:PublicKey and Vapid:PrivateKey must be a matching Base64URL-encoded P-256 key pair.");
        }

        return new VapidDetails(subject, publicKey, privateKey);
    }

    private static bool IsMatchingPair(string publicKey, string privateKey)
    {
        byte[]? scalar = null;
        try
        {
            var point = Base64UrlEncoder.DecodeBytes(publicKey);
            scalar = Base64UrlEncoder.DecodeBytes(privateKey);
            if (point.Length != 65 || point[0] != 4 || scalar.Length != 32 ||
                Base64UrlEncoder.Encode(point) != publicKey || Base64UrlEncoder.Encode(scalar) != privateKey)
            {
                return false;
            }

            var parameters = new ECParameters
            {
                Curve = ECCurve.NamedCurves.nistP256,
                Q = new ECPoint { X = point[1..33], Y = point[33..65] }
            };
            using var verifier = ECDsa.Create(parameters);
            parameters.D = scalar;
            using var signer = ECDsa.Create(parameters);
            var check = "Validate configured VAPID key pair"u8;
            var signature = signer.SignData(check, HashAlgorithmName.SHA256);
            return verifier.VerifyData(check, signature, HashAlgorithmName.SHA256);
        }
        catch (Exception error) when (error is ArgumentException or FormatException or CryptographicException)
        {
            return false;
        }
        finally
        {
            if (scalar is not null)
            {
                CryptographicOperations.ZeroMemory(scalar);
            }
        }
    }
}
