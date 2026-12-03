using System.Security.Cryptography;
using System.Text;

namespace Explorer.Api.Middleware;

/// <summary>Double-submit CSRF protection for cookie-authenticated browser requests.</summary>
public sealed class CsrfProtectionMiddleware(RequestDelegate next)
{
    private static readonly HashSet<string> SafeMethods = new(StringComparer.OrdinalIgnoreCase)
        { "GET", "HEAD", "OPTIONS", "TRACE" };

    public async Task InvokeAsync(HttpContext context)
    {
        var isAuthEstablishment = context.Request.Path.StartsWithSegments("/api/auth/login")
            || context.Request.Path.StartsWithSegments("/api/auth/register");
        var hasCookieSession = context.Request.Cookies.ContainsKey("explore_syria_auth");

        // Non-browser clients may continue using Authorization: Bearer without CSRF tokens.
        // Cookie sessions and login/register requests always require the double-submit token.
        if (!SafeMethods.Contains(context.Request.Method) && (hasCookieSession || isAuthEstablishment))
        {
            var cookie = context.Request.Cookies["XSRF-TOKEN"];
            var header = context.Request.Headers["X-XSRF-TOKEN"].FirstOrDefault();
            if (string.IsNullOrWhiteSpace(cookie) || string.IsNullOrWhiteSpace(header))
            {
                context.Response.StatusCode = StatusCodes.Status400BadRequest;
                await context.Response.WriteAsJsonAsync(new { message = "CSRF validation token is missing. Refresh the page and try again." });
                return;
            }

            var cookieBytes = Encoding.UTF8.GetBytes(cookie);
            var headerBytes = Encoding.UTF8.GetBytes(header);
            if (cookieBytes.Length != headerBytes.Length || !CryptographicOperations.FixedTimeEquals(cookieBytes, headerBytes))
            {
                context.Response.StatusCode = StatusCodes.Status400BadRequest;
                await context.Response.WriteAsJsonAsync(new { message = "CSRF validation failed." });
                return;
            }
        }

        await next(context);
    }
}
