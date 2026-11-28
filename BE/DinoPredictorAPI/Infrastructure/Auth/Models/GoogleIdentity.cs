namespace DinoPredictorAPI.Infrastructure;

public sealed record GoogleIdentity(string Subject, string Email, string? Name, string? PictureUrl);
