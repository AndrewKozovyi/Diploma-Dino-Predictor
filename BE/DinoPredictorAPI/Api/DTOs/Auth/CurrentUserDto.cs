namespace DinoPredictorAPI.Api;

public sealed class CurrentUserDto
{
    public Guid Id { get; init; }
    public string DisplayName { get; init; } = null!;
    public string Email { get; init; } = null!;
    public string? AvatarUrl { get; init; }
    public bool HasPassword { get; init; }
    public bool HasGoogle { get; init; }
}
