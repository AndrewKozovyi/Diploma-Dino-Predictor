namespace DinoPredictorAPI.Api;

public sealed class UpdateProfileRequestDto
{
    public string DisplayName { get; init; } = "";
    public string Email { get; init; } = "";
}
