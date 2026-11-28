namespace DinoPredictorAPI.Interfaces;

public interface IGoogleTokenValidator
{
    Task<GoogleIdentity> ValidateAsync(string credential);
}
