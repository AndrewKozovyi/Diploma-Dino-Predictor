using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DinoPredictorAPI.Api;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class AccountController(IAccountService account) : ControllerBase, IAccountController
{
    [AllowAnonymous]
    [HttpGet("{id:guid}")]
    public Task<UserDto> GetById(Guid id, CancellationToken ct)
    {
        return account.GetByIdAsync(id, ct);
    }

    [HttpGet]
    public Task<CurrentUserDto> GetCurrent(CancellationToken ct)
    {
        return account.GetAsync(ct);
    }

    [HttpPut]
    public Task<CurrentUserDto> UpdateProfile(UpdateProfileRequestDto request, CancellationToken ct)
    {
        return account.UpdateProfileAsync(request, ct);
    }

    [HttpPut("avatar")]
    public Task<CurrentUserDto> SetAvatar(IFormFile image, CancellationToken ct)
    {
        return account.SetAvatarAsync(image, ct);
    }

    [HttpPut("password")]
    public async Task<CurrentUserDto> ChangePassword(ChangePasswordRequestDto request, CancellationToken ct)
    {
        var session = await account.ChangePasswordAsync(request, ct);
        AuthCookies.Write(Response, session);
        return session.User;
    }

    [HttpDelete("avatar")]
    public Task<CurrentUserDto> RemoveAvatar(CancellationToken ct)
    {
        return account.RemoveAvatarAsync(ct);
    }

    [HttpDelete]
    public async Task<NoContentResult> Delete(DeleteAccountRequestDto request, CancellationToken ct)
    {
        await account.DeleteAsync(request, ct);
        AuthCookies.Clear(Response);
        return NoContent();
    }
}
