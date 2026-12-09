using System.Security.Claims;

namespace Explorer.Api.Services;

public static class UserClaimsExtensions
{
    public static string? GetUserId(this ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier);

    /// <summary>The name shown next to a user's content (matches what posts and comments already use).</summary>
    public static string GetDisplayName(this ClaimsPrincipal user, string fallback = "Explorer") =>
        user.FindFirstValue("FullName") ?? user.FindFirstValue(ClaimTypes.Name) ?? fallback;
}
