namespace DinoPredictorAPI.Application;

public sealed class GoogleSignInStrategy(DinoPredictorDbContext db, IGoogleTokenValidator google, TimeProvider time)
    : ISignInStrategy<GoogleLoginRequestDto>
{
    public async Task<User> SignInAsync(GoogleLoginRequestDto request, CancellationToken ct)
    {
        var identity = await google.ValidateAsync(request.Credential);
        var email = identity.Email.ToLowerInvariant();

        var user =
            await db.Users.FirstOrDefaultAsync(x => x.GoogleSubject == identity.Subject, ct)
            ?? await db.Users.FirstOrDefaultAsync(x => x.Email == email, ct);

        if (user is null)
        {
            user = new User
            {
                Id = Guid.CreateVersion7(),
                Email = email,
                DisplayName = AccountRules.TryDisplayName(identity.Name) ?? AccountRules.DisplayNameFromEmail(email),
                CreatedAt = time.GetUtcNow().UtcDateTime,
            };
            db.Users.Add(user);
        }

        user.GoogleSubject = identity.Subject;
        if (user.AvatarPublicId is null && identity.PictureUrl is not null)
        {
            user.AvatarUrl = identity.PictureUrl;
        }
        await db.SaveChangesAsync(ct);

        return user;
    }
}
