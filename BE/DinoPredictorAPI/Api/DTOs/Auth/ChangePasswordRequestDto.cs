namespace DinoPredictorAPI.Api;

public sealed class ChangePasswordRequestDto
{
    public string? CurrentPassword { get; init; }

    public string NewPassword { get; init; } = "";
}
