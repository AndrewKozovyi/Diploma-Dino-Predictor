namespace DinoPredictorAPI.Infrastructure;

public static class AuthCookies
{
    public const string Access = "dp_access";
    public const string Refresh = "dp_refresh";

    private const string AccessPath = "/api";
    private const string RefreshPath = "/api/auth";

    public static void Write(HttpResponse response, AuthSession session)
    {
        response.Cookies.Append(Access, session.AccessToken, Options(AccessPath, session.ExpiresAt));
        response.Cookies.Append(Refresh, session.RefreshToken, Options(RefreshPath, session.ExpiresAt));
    }

    public static void Clear(HttpResponse response)
    {
        response.Cookies.Delete(Access, Options(AccessPath, null));
        response.Cookies.Delete(Refresh, Options(RefreshPath, null));
    }

    private static CookieOptions Options(string path, DateTime? expires)
    {
        return new()
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = path,
            Expires = expires,
            IsEssential = true,
        };
    }
}
