using System.Text.Json.Serialization;

namespace DinoPredictorAPI.Api;

[JsonPolymorphic(TypeDiscriminatorPropertyName = "loginType")]
[JsonDerivedType(typeof(PasswordLoginRequestDto), "password")]
[JsonDerivedType(typeof(GoogleLoginRequestDto), "google")]
public class LoginRequestDto;
