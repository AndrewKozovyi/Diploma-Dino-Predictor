using System.Net.Mail;

namespace DinoPredictorAPI.Application;

public static class AccountRules
{
    private const int MaxDisplayNameLength = 48;
    private const int MaxEmailLength = 254;
    private const int MinPasswordLength = 8;
    private const int MaxPasswordLength = 128;

    public static string DisplayName(string value) =>
        TryDisplayName(value) ?? throw new AccountException(AccountErrors.InvalidDisplayName);

    public static string? TryDisplayName(string? value)
    {
        var name = value?.Trim();
        return name is { Length: > 0 and <= MaxDisplayNameLength } && !name.Any(char.IsControl) ? name : null;
    }

    public static string DisplayNameFromEmail(string email)
    {
        var name = email.Split('@')[0];
        return name[..Math.Min(name.Length, MaxDisplayNameLength)];
    }

    public static string Email(string value)
    {
        var email = value.Trim().ToLowerInvariant();
        return email.Length <= MaxEmailLength && MailAddress.TryCreate(email, out var parsed) && parsed.Address == email
            ? email
            : throw new AccountException(AccountErrors.InvalidEmail);
    }

    public static string Password(string password)
    {
        return password.Length is >= MinPasswordLength and <= MaxPasswordLength
            ? password
            : throw new AccountException(AccountErrors.WeakPassword);
    }
}
