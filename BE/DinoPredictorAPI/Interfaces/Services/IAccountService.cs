namespace DinoPredictorAPI.Interfaces;

public interface IAccountService
{
    Task<CurrentUserDto> GetAsync(CancellationToken ct);
    Task<UserDto> GetByIdAsync(Guid id, CancellationToken ct);
    Task<CurrentUserDto> UpdateProfileAsync(UpdateProfileRequestDto request, CancellationToken ct);
    Task<AuthSession> ChangePasswordAsync(ChangePasswordRequestDto request, CancellationToken ct);
    Task<CurrentUserDto> SetAvatarAsync(IFormFile image, CancellationToken ct);
    Task<CurrentUserDto> RemoveAvatarAsync(CancellationToken ct);
    Task DeleteAsync(DeleteAccountRequestDto request, CancellationToken ct);
}
