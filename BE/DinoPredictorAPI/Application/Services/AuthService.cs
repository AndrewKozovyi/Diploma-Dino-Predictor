using DinoPredictorAPI.Interfaces.Services;
using Microsoft.Extensions.Options;

namespace DinoPredictorAPI.Application;

public sealed class AuthService(
    DinoPredictorDbContext db,
    ITokenService tokens,
    IServiceProvider services,
    IOptions<AuthOptions> options,
    TimeProvider time
) : IAuthService
{
    private DateTime Now => time.GetUtcNow().UtcDateTime;

    public Task<AuthSession> RegisterAsync(RegisterRequestDto request, CancellationToken ct)
    {
        return SignInAsync(request, ct);
    }

    public Task<AuthSession> LoginAsync(LoginRequestDto request, CancellationToken ct)
    {
        return request switch
        {
            PasswordLoginRequestDto password => SignInAsync(password, ct),
            GoogleLoginRequestDto google => SignInAsync(google, ct),
            _ => throw new AccountException(AccountErrors.InvalidLoginType),
        };
    }

    public async Task LogoutAsync(string? refreshToken, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(refreshToken))
        {
            return;
        }

        var hash = tokens.Hash(refreshToken);
        await db.RefreshTokens.Where(x => x.TokenHash == hash).ExecuteDeleteAsync(ct);
    }

    public async Task<AuthSession?> RefreshAsync(string? refreshToken, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(refreshToken))
        {
            return null;
        }

        var hash = tokens.Hash(refreshToken);
        var stored = await db.RefreshTokens.Include(x => x.User).FirstOrDefaultAsync(x => x.TokenHash == hash, ct);

        if (stored is null)
        {
            return null;
        }

        db.RefreshTokens.Remove(stored);

        if (stored.ExpiresAt <= Now)
        {
            await db.SaveChangesAsync(ct);
            return null;
        }

        return await StartSessionAsync(stored.User, ct);
    }

    private async Task<AuthSession> SignInAsync<TRequest>(TRequest request, CancellationToken ct)
    {
        var user = await services.GetRequiredService<ISignInStrategy<TRequest>>().SignInAsync(request, ct);
        return await StartSessionAsync(user, ct);
    }

    public async Task<AuthSession> RestartSessionsAsync(User user, CancellationToken ct)
    {
        await db.RefreshTokens.Where(x => x.UserId == user.Id).ExecuteDeleteAsync(ct);
        return await StartSessionAsync(user, ct);
    }

    private async Task<AuthSession> StartSessionAsync(User user, CancellationToken ct)
    {
        var now = Now;
        await db.RefreshTokens.Where(x => x.UserId == user.Id && x.ExpiresAt <= now).ExecuteDeleteAsync(ct);

        var (refreshToken, hash) = tokens.CreateRefreshToken();
        var expiresAt = now.AddDays(options.Value.RefreshTokenDays);
        db.RefreshTokens.Add(
            new RefreshToken
            {
                TokenHash = hash,
                UserId = user.Id,
                CreatedAt = now,
                ExpiresAt = expiresAt,
            }
        );
        await db.SaveChangesAsync(ct);

        return new AuthSession(
            UserMappings.ToCurrent(user),
            tokens.CreateAccessToken(user.Id),
            refreshToken,
            expiresAt
        );
    }
}
