namespace DinoPredictorAPI.Api;

public sealed class RegisterRequestDto
{
    public string Email { get; init; } = "";
    public string? DisplayName { get; init; }
    public string Password { get; init; } = "";
}
