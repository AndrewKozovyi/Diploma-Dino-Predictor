using Microsoft.AspNetCore.Mvc;

namespace DinoPredictorAPI.Interfaces;

public interface IAuthController
{
    Task<CurrentUserDto> Register(RegisterRequestDto request, CancellationToken ct);
    Task<CurrentUserDto> Login(LoginRequestDto request, CancellationToken ct);
    Task<ActionResult<CurrentUserDto>> Refresh(CancellationToken ct);
    Task<NoContentResult> Logout(CancellationToken ct);
}
