using System.ComponentModel.DataAnnotations;

namespace DinoPredictorAPI.Infrastructure;

public sealed class AuthOptions
{
    public const string Section = "Auth";

    [Required]
    [MinLength(32)]
    public string JwtSecret { get; init; } = null!;

    [Required]
    public string GoogleClientId { get; init; } = null!;

    [Required]
    public string Issuer { get; init; } = null!;

    [Range(1, 1440)]
    public int AccessTokenMinutes { get; init; }

    [Range(1, 365)]
    public int RefreshTokenDays { get; init; }
}
