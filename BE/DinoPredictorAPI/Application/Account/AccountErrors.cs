namespace DinoPredictorAPI.Application;

public sealed record AccountError(int Status, string Code, string Message);

public static class AccountErrors
{
    public static readonly AccountError InvalidDisplayName = new(
        StatusCodes.Status400BadRequest,
        "account.invalidDisplayName",
        "The display name must be 1-48 characters long."
    );

    public static readonly AccountError InvalidEmail = new(
        StatusCodes.Status400BadRequest,
        "account.invalidEmail",
        "The email is not valid."
    );

    public static readonly AccountError WeakPassword = new(
        StatusCodes.Status400BadRequest,
        "account.weakPassword",
        "The password must be 8-128 characters long."
    );

    public static readonly AccountError EmailTaken = new(
        StatusCodes.Status409Conflict,
        "account.emailTaken",
        "An account with this email already exists."
    );

    public static readonly AccountError InvalidCredentials = new(
        StatusCodes.Status401Unauthorized,
        "account.invalidCredentials",
        "Wrong email or password."
    );

    public static readonly AccountError WrongPassword = new(
        StatusCodes.Status400BadRequest,
        "account.wrongPassword",
        "The current password is wrong."
    );

    public static readonly AccountError InvalidGoogleToken = new(
        StatusCodes.Status401Unauthorized,
        "account.invalidGoogleToken",
        "Google sign-in failed."
    );

    public static readonly AccountError SessionExpired = new(
        StatusCodes.Status401Unauthorized,
        "auth.sessionExpired",
        "The session has expired."
    );

    public static readonly AccountError UserNotFound = new(
        StatusCodes.Status404NotFound,
        "user.notFound",
        "The user was not found."
    );

    public static readonly AccountError InvalidLoginType = new(
        StatusCodes.Status400BadRequest,
        "account.invalidLoginType",
        "The login type is missing or not supported."
    );
}

public sealed class AccountException(AccountError error, Exception? innerException = null)
    : Exception(error.Message, innerException)
{
    public AccountError Error { get; } = error;
}
