namespace Explorer.Application.Common;

/// <summary>Shared rules for image URLs stored on catalogue items.</summary>
public static class ImageUrlRules
{
    public const int MaxLength = 500;

    /// <summary>
    /// Empty values are allowed. Otherwise the URL must be a site-relative path
    /// (for example an uploaded file) or an absolute http(s) URL.
    /// </summary>
    public static bool IsValid(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return true;

        var value = url.Trim();
        if (value.Length > MaxLength) return false;

        if (value.StartsWith('/')) return !value.StartsWith("//", StringComparison.Ordinal) && !value.Contains("..", StringComparison.Ordinal);

        return Uri.TryCreate(value, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp);
    }
}
