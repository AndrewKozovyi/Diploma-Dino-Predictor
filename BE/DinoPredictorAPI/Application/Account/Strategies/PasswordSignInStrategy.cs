using Microsoft.AspNetCore.Identity;

namespace DinoPredictorAPI.Application;

public sealed class PasswordSignInStrategy(DinoPredictorDbContext db, IPasswordHasher<User> hasher)
    : ISignInStrategy<PasswordLoginRequestDto>
{
    public async Task<User> SignInAsync(PasswordLoginRequestDto request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(x => x.Email == email, ct);

        var verification = user?.PasswordHash is null
            ? PasswordVerificationResult.Failed
            : hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);

        if (verification == PasswordVerificationResult.Failed)
        {
            throw new AccountException(AccountErrors.InvalidCredentials);
        }

        if (verification == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user!.PasswordHash = hasher.HashPassword(user, request.Password);
        }

        return user!;
    }
}
