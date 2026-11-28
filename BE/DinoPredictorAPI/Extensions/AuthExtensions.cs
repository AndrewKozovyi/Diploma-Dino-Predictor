using DinoPredictorAPI.Interfaces.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace DinoPredictorAPI.Extensions;

public static class AuthExtensions
{
    private static readonly TimeSpan ClockSkew = TimeSpan.FromSeconds(30);

    public static IServiceCollection AddAccounts(this IServiceCollection services, IConfiguration configuration)
    {
        services
            .AddOptions<AuthOptions>()
            .BindConfiguration(AuthOptions.Section)
            .ValidateDataAnnotations()
            .ValidateOnStart();
        var options =
            configuration.GetSection(AuthOptions.Section).Get<AuthOptions>()
            ?? throw new InvalidOperationException($"{AuthOptions.Section} is not configured");

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(jwt =>
            {
                jwt.MapInboundClaims = false;
                jwt.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidIssuer = options.Issuer,
                    ValidAudience = options.Issuer,
                    IssuerSigningKey = TokenService.SigningKey(options),
                    ClockSkew = ClockSkew,
                };
                jwt.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        context.Token = context.Request.Cookies[AuthCookies.Access];
                        return Task.CompletedTask;
                    },
                    OnChallenge = context =>
                    {
                        context.HandleResponse();
                        throw new AccountException(AccountErrors.SessionExpired);
                    },
                };
            });
        services.AddAuthorization();

        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
        services.AddSingleton<ITokenService, TokenService>();
        services.AddSingleton<IGoogleTokenValidator, GoogleTokenValidator>();
        services.AddScoped<ICurrentUser, CurrentUser>();
        services.AddScoped<ISignInStrategy<RegisterRequestDto>, SignUpStrategy>();
        services.AddScoped<ISignInStrategy<PasswordLoginRequestDto>, PasswordSignInStrategy>();
        services.AddScoped<ISignInStrategy<GoogleLoginRequestDto>, GoogleSignInStrategy>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IAccountService, AccountService>();

        return services;
    }

    public static IApplicationBuilder UseAccount(this IApplicationBuilder app) =>
        app.UseAuthentication()
            .Use(
                async (context, next) =>
                {
                    if (
                        context.Request.Cookies.ContainsKey(AuthCookies.Access)
                        && context.User.Identity?.IsAuthenticated != true
                        && !context.Request.Path.StartsWithSegments("/api/auth")
                    )
                    {
                        throw new AccountException(AccountErrors.SessionExpired);
                    }

                    await next();
                }
            )
            .UseAuthorization();
}
