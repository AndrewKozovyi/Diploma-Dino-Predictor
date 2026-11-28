using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace DinoPredictorAPI.Infrastructure;

public sealed class TokenService(IOptions<AuthOptions> options, TimeProvider time) : ITokenService
{
    private const int RefreshTokenBytes = 32;
    private static readonly JsonWebTokenHandler Handler = new();

    public static SymmetricSecurityKey SigningKey(AuthOptions options) =>
        new(Encoding.UTF8.GetBytes(options.JwtSecret));

    public string CreateAccessToken(Guid userId)
    {
        var auth = options.Value;
        var now = time.GetUtcNow().UtcDateTime;

        return Handler.CreateToken(
            new SecurityTokenDescriptor
            {
                Issuer = auth.Issuer,
                Audience = auth.Issuer,
                Subject = new ClaimsIdentity([new Claim(JwtRegisteredClaimNames.Sub, userId.ToString())]),
                IssuedAt = now,
                NotBefore = now,
                Expires = now.AddMinutes(auth.AccessTokenMinutes),
                SigningCredentials = new SigningCredentials(SigningKey(auth), SecurityAlgorithms.HmacSha256),
            }
        );
    }

    public (string Token, byte[] Hash) CreateRefreshToken()
    {
        var token = Base64UrlEncoder.Encode(RandomNumberGenerator.GetBytes(RefreshTokenBytes));
        return (token, Hash(token));
    }

    public byte[] Hash(string refreshToken)
    {
        return SHA256.HashData(Encoding.UTF8.GetBytes(refreshToken));
    }
}
