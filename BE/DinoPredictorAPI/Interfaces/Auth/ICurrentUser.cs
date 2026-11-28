namespace DinoPredictorAPI.Interfaces;

public interface ICurrentUser
{
    /// <summary>The signed-in user, null for anonymous requests.</summary>
    Guid? Id { get; }
}
