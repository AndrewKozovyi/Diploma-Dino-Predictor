using Google.Apis.Auth;
using Microsoft.Extensions.Options;

namespace DinoPredictorAPI.Infrastructure;

public sealed class GoogleTokenValidator(IOptions<AuthOptions> options) : IGoogleTokenValidator
{
    public async Task<GoogleIdentity> ValidateAsync(string credential)
    {
        GoogleJsonWebSignature.Payload payload;
        try
        {
            payload = await GoogleJsonWebSignature.ValidateAsync(
                credential,
                new GoogleJsonWebSignature.ValidationSettings { Audience = [options.Value.GoogleClientId] }
            );
        }
        catch (Exception ex) when (ex is InvalidJwtException or FormatException or ArgumentException)
        {
            throw new AccountException(AccountErrors.InvalidGoogleToken, ex);
        }

        if (!payload.EmailVerified || string.IsNullOrEmpty(payload.Email))
        {
            throw new AccountException(AccountErrors.InvalidGoogleToken);
        }

        return new GoogleIdentity(payload.Subject, payload.Email, payload.Name, payload.Picture);
    }
}
