namespace DinoPredictorAPI.Api;

public sealed class GoogleLoginRequestDto : LoginRequestDto
{
    public string Credential { get; init; } = "";
}
