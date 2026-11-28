using System.Linq.Expressions;

namespace DinoPredictorAPI.Application;

public static class UserMappings
{
    public static readonly Expression<Func<User, UserDto>> ToDto = x => new UserDto
    {
        Id = x.Id,
        DisplayName = x.DisplayName,
        AvatarUrl = x.AvatarUrl,
    };

    public static CurrentUserDto ToCurrent(User x) =>
        new()
        {
            Id = x.Id,
            DisplayName = x.DisplayName,
            Email = x.Email,
            AvatarUrl = x.AvatarUrl,
            HasPassword = x.PasswordHash is not null,
            HasGoogle = x.GoogleSubject is not null,
        };
}
