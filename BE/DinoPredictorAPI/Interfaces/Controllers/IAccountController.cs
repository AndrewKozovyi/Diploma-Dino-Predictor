using Microsoft.AspNetCore.Mvc;

namespace DinoPredictorAPI.Interfaces;

public interface IAccountController
{
    Task<CurrentUserDto> GetCurrent(CancellationToken ct);
    Task<UserDto> GetById(Guid id, CancellationToken ct);
    Task<CurrentUserDto> UpdateProfile(UpdateProfileRequestDto request, CancellationToken ct);
    Task<CurrentUserDto> ChangePassword(ChangePasswordRequestDto request, CancellationToken ct);
    Task<CurrentUserDto> SetAvatar(IFormFile image, CancellationToken ct);
    Task<CurrentUserDto> RemoveAvatar(CancellationToken ct);
    Task<NoContentResult> Delete(DeleteAccountRequestDto request, CancellationToken ct);
}
