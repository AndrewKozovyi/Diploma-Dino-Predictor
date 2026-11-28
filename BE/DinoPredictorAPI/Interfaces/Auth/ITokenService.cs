namespace DinoPredictorAPI.Interfaces;

public interface ITokenService
{
    string CreateAccessToken(Guid userId);
    (string Token, byte[] Hash) CreateRefreshToken();
    byte[] Hash(string refreshToken);
}
