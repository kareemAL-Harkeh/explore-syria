namespace Explorer.Api.Seo;

public static class SeoSite
{
    public const string SiteName = "Discover Syria";

    /// <summary>
    /// Public base URL used for canonical links, Open Graph tags and the sitemap.
    /// Set Seo__SiteUrl in production; otherwise the current request's scheme and host are used.
    /// </summary>
    public static string ResolveUrl(IConfiguration configuration, HttpRequest request)
    {
        var configured = configuration["Seo:SiteUrl"];
        if (!string.IsNullOrWhiteSpace(configured) &&
            Uri.TryCreate(configured.Trim(), UriKind.Absolute, out var uri) &&
            (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
        {
            return uri.GetLeftPart(UriPartial.Authority);
        }

        return $"{request.Scheme}://{request.Host}";
    }
}
