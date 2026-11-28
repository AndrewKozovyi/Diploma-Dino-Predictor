namespace DinoPredictorAPI.Interfaces.Services;

public interface IAuthService
{
    Task<AuthSession> RegisterAsync(RegisterRequestDto request, CancellationToken ct);
    Task<AuthSession> LoginAsync(LoginRequestDto request, CancellationToken ct);
    Task<AuthSession?> RefreshAsync(string? refreshToken, CancellationToken ct);
    Task LogoutAsync(string? refreshToken, CancellationToken ct);
    Task<AuthSession> RestartSessionsAsync(User user, CancellationToken ct);
}
