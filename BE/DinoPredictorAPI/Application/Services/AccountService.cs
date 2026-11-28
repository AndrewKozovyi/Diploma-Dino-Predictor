using DinoPredictorAPI.Interfaces.Services;
using Microsoft.AspNetCore.Identity;
using SixLabors.ImageSharp;

namespace DinoPredictorAPI.Application;

public sealed class AccountService(
    DinoPredictorDbContext db,
    ICurrentUser currentUser,
    IAuthService auth,
    IPasswordHasher<User> hasher,
    IImagePreprocessor preprocessor,
    IImageStorage storage
) : IAccountService
{
    public async Task<UserDto> GetByIdAsync(Guid id, CancellationToken ct) =>
        await db.Users.AsNoTracking().Where(x => x.Id == id).Select(UserMappings.ToDto).FirstOrDefaultAsync(ct)
        ?? throw new AccountException(AccountErrors.UserNotFound);

    public async Task<CurrentUserDto> GetAsync(CancellationToken ct)
    {
        return UserMappings.ToCurrent(await LoadAsync(ct));
    }

    public async Task<CurrentUserDto> UpdateProfileAsync(UpdateProfileRequestDto request, CancellationToken ct)
    {
        var user = await LoadAsync(ct);
        user.DisplayName = AccountRules.DisplayName(request.DisplayName);
        user.Email = AccountRules.Email(request.Email);

        await db.SaveUserAsync(ct);

        return UserMappings.ToCurrent(user);
    }

    public async Task<CurrentUserDto> SetAvatarAsync(IFormFile image, CancellationToken ct)
    {
        var user = await LoadAsync(ct);

        await using var upload = image.OpenReadStream();
        using var prepared = preprocessor.Prepare(upload);
        using var avatar = new MemoryStream();
        await prepared.ModelView.SaveAsJpegAsync(avatar, ct);
        avatar.Position = 0;

        var previous = user.AvatarPublicId;
        var publicId = await storage.UploadAsync(avatar, ct);
        user.AvatarPublicId = publicId;
        user.AvatarUrl = storage.GetUrl(publicId);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            await storage.DeleteAsync([publicId], CancellationToken.None);
            throw;
        }

        await DeleteAvatarAsync(previous);

        return UserMappings.ToCurrent(user);
    }

    public async Task<AuthSession> ChangePasswordAsync(ChangePasswordRequestDto request, CancellationToken ct)
    {
        var user = await LoadAsync(ct);
        VerifyPassword(user, request.CurrentPassword);

        user.PasswordHash = hasher.HashPassword(user, AccountRules.Password(request.NewPassword));

        return await auth.RestartSessionsAsync(user, ct);
    }

    public async Task<CurrentUserDto> RemoveAvatarAsync(CancellationToken ct)
    {
        var user = await LoadAsync(ct);
        var previous = user.AvatarPublicId;

        user.AvatarPublicId = null;
        user.AvatarUrl = null;
        await db.SaveUserAsync(ct);

        await DeleteAvatarAsync(previous);

        return UserMappings.ToCurrent(user);
    }

    public async Task DeleteAsync(DeleteAccountRequestDto request, CancellationToken ct)
    {
        var user = await LoadAsync(ct);
        VerifyPassword(user, request.Password);

        await db.Users.Where(u => u.Id == user.Id).ExecuteDeleteAsync(ct);

        await DeleteAvatarAsync(user.AvatarPublicId);
    }

    private async Task<User> LoadAsync(CancellationToken ct)
    {
        return await db.Users.FirstOrDefaultAsync(x => x.Id == currentUser.Id, ct)
            ?? throw new AccountException(AccountErrors.SessionExpired);
    }

    private void VerifyPassword(User user, string? password)
    {
        if (
            user.PasswordHash is not null
            && hasher.VerifyHashedPassword(user, user.PasswordHash, password ?? "") == PasswordVerificationResult.Failed
        )
        {
            throw new AccountException(AccountErrors.WrongPassword);
        }
    }

    private async Task DeleteAvatarAsync(string? publicId)
    {
        if (publicId is not null)
        {
            await storage.DeleteAsync([publicId], CancellationToken.None);
        }
    }
}
