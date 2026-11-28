namespace DinoPredictorAPI.Interfaces;

public interface ISignInStrategy<in TRequest>
{
    Task<User> SignInAsync(TRequest request, CancellationToken ct);
}
