namespace DinoPredictorAPI.Api;

public sealed class UserDto
{
    public Guid Id { get; init; }
    public string DisplayName { get; init; } = null!;
    public string? AvatarUrl { get; init; }
}
