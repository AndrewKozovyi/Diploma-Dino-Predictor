namespace DinoPredictorAPI.Infrastructure;

public sealed record AuthSession(CurrentUserDto User, string AccessToken, string RefreshToken, DateTime ExpiresAt);
