using Microsoft.AspNetCore.Identity;

namespace DinoPredictorAPI.Application;

public sealed class SignUpStrategy(DinoPredictorDbContext db, IPasswordHasher<User> hasher, TimeProvider time)
    : ISignInStrategy<RegisterRequestDto>
{
    public async Task<User> SignInAsync(RegisterRequestDto request, CancellationToken ct)
    {
        var email = AccountRules.Email(request.Email);
        var user = new User
        {
            Id = Guid.CreateVersion7(),
            Email = AccountRules.Email(request.Email),
            DisplayName = string.IsNullOrWhiteSpace(request.DisplayName)
                ? AccountRules.DisplayNameFromEmail(email)
                : AccountRules.DisplayName(request.DisplayName),
            CreatedAt = time.GetUtcNow().UtcDateTime,
        };
        user.PasswordHash = hasher.HashPassword(user, AccountRules.Password(request.Password));

        db.Users.Add(user);
        await db.SaveUserAsync(ct);

        return user;
    }
}
