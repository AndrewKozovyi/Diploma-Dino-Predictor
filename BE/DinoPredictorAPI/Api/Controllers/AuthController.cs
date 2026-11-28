using DinoPredictorAPI.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace DinoPredictorAPI.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public sealed class AuthController(IAuthService auth) : ControllerBase, IAuthController
{
    [HttpPost("register")]
    public async Task<CurrentUserDto> Register(RegisterRequestDto request, CancellationToken ct)
    {
        return Start(await auth.RegisterAsync(request, ct));
    }

    [HttpPost("login")]
    public async Task<CurrentUserDto> Login(LoginRequestDto request, CancellationToken ct)
    {
        return Start(await auth.LoginAsync(request, ct));
    }

    [HttpPost("logout")]
    public async Task<NoContentResult> Logout(CancellationToken ct)
    {
        await auth.LogoutAsync(Request.Cookies[AuthCookies.Refresh], ct);
        AuthCookies.Clear(Response);
        return NoContent();
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<CurrentUserDto>> Refresh(CancellationToken ct)
    {
        var session = await auth.RefreshAsync(Request.Cookies[AuthCookies.Refresh], ct);
        if (session is null)
        {
            AuthCookies.Clear(Response);
            return NoContent();
        }

        return Start(session);
    }

    private CurrentUserDto Start(AuthSession session)
    {
        AuthCookies.Write(Response, session);
        return session.User;
    }
}
