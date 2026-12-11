using System.Security.Cryptography;
using Microsoft.IdentityModel.Tokens;

namespace TodoBackend.Api.Features.Push;

public static class SubscriptionValidation
{
    public static bool IsValid(SubscriptionRequest request)
    {
        if (!Uri.TryCreate(request.Endpoint, UriKind.Absolute, out var endpoint) ||
            endpoint.Scheme != Uri.UriSchemeHttps || !string.IsNullOrEmpty(endpoint.UserInfo) ||
            !string.IsNullOrEmpty(endpoint.Fragment) ||
            !(endpoint.Host == "fcm.googleapis.com" ||
              endpoint.Host == "updates.push.services.mozilla.com" ||
              endpoint.Host.EndsWith(".push.services.mozilla.com", StringComparison.Ordinal) ||
              endpoint.Host == "web.push.apple.com" ||
              endpoint.Host.EndsWith(".push.apple.com", StringComparison.Ordinal)) ||
            endpoint.Port != 443 || request.Keys?.P256dh is null || request.Keys.Auth is null)
        {
            return false;
        }
        try
        {
            var key = Base64UrlEncoder.DecodeBytes(request.Keys.P256dh);
            if (key.Length != 65 || key[0] != 4 || Base64UrlEncoder.DecodeBytes(request.Keys.Auth).Length != 16)
            {
                return false;
            }
            using var agreement = ECDiffieHellman.Create(new ECParameters
            {
                Curve = ECCurve.NamedCurves.nistP256,
                Q = new ECPoint { X = key[1..33], Y = key[33..65] }
            });
            return true;
        }
        catch (Exception exception) when (exception is FormatException or CryptographicException)
        {
            return false;
        }
    }
}
