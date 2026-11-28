namespace DinoPredictorAPI.Api;

public sealed class PasswordLoginRequestDto : LoginRequestDto
{
    public string Email { get; init; } = "";
    public string Password { get; init; } = "";
}
