using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Explorer.Domain.Common;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Seo;

public sealed record SeoPage(
    string Title,
    string Description,
    string Path,
    string? ImageUrl = null,
    string OgType = "website",
    bool NoIndex = false,
    string? JsonLd = null);

public sealed record SeoRenderResult(int StatusCode, string Html);

/// <summary>
/// The React app is a single-page app, so crawlers and link previews (WhatsApp, Facebook, X, Google)
/// would only ever see one generic title. This service serves the built index.html with the right
/// title, description, canonical URL, Open Graph tags and JSON-LD for the requested page.
/// </summary>
public sealed class SpaSeoRenderer
{
    private const int MaxDescriptionLength = 160;

    private static readonly Regex TitleTag = new(@"<title>.*?</title>", RegexOptions.Singleline | RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex DescriptionTag = new(@"<meta\s+name=""description"".*?/>", RegexOptions.Singleline | RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex OpenGraphTags = new(@"<meta\s+property=""og:(title|description|type)"".*?/>", RegexOptions.Singleline | RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex Whitespace = new(@"\s+", RegexOptions.Compiled);

    // Pages that exist in the React router. Anything else answers with a real 404 status.
    private static readonly HashSet<string> KnownRoots = new(StringComparer.OrdinalIgnoreCase)
    {
        "places", "cities", "regions", "posts", "about", "search", "login", "register",
        "admin", "favorites", "trips", "profile", "crafts"
    };

    private static readonly HashSet<string> PrivateRoots = new(StringComparer.OrdinalIgnoreCase)
    {
        "login", "register", "admin", "favorites", "trips"
    };

    private readonly IConfiguration _configuration;
    private readonly ILogger<SpaSeoRenderer> _logger;
    private string? _template;
    private DateTime _templateStamp;

    public SpaSeoRenderer(IConfiguration configuration, ILogger<SpaSeoRenderer> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<SeoRenderResult> RenderAsync(string indexPath, HttpContext context, ExplorerDbContext db, CancellationToken cancellationToken)
    {
        var template = await LoadTemplateAsync(indexPath, cancellationToken);
        var siteUrl = SeoSite.ResolveUrl(_configuration, context.Request);
        var path = context.Request.Path.Value ?? "/";

        SeoPage page;
        var status = StatusCodes.Status200OK;
        try
        {
            (page, status) = await ResolvePageAsync(path, siteUrl, db, cancellationToken);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            // SEO is an enhancement: never take the whole site down because a lookup failed.
            _logger.LogWarning(ex, "SEO metadata lookup failed for {Path}", path);
            page = DefaultPage(path);
        }

        return new SeoRenderResult(status, Inject(template, page, siteUrl));
    }

    // ---- routing ----------------------------------------------------------------------------

    private async Task<(SeoPage Page, int Status)> ResolvePageAsync(string path, string siteUrl, ExplorerDbContext db, CancellationToken ct)
    {
        var segments = path.Trim('/').Split('/', StringSplitOptions.RemoveEmptyEntries)
            .Select(Uri.UnescapeDataString).ToArray();

        if (segments.Length == 0) return (HomePage(siteUrl), StatusCodes.Status200OK);

        var root = segments[0];
        if (!KnownRoots.Contains(root)) return (NotFoundPage(path), StatusCodes.Status404NotFound);

        if (PrivateRoots.Contains(root))
            return (DefaultPage(path) with { NoIndex = true }, StatusCodes.Status200OK);

        if (segments.Length == 1)
        {
            return (root.ToLowerInvariant() switch
            {
                "places" => new SeoPage(
                    "Places to visit in Syria | أماكن سياحية في سوريا - " + SeoSite.SiteName,
                    "Browse landmarks, castles, souks and natural wonders across Syria with photos, maps and traveller reviews. تصفح المعالم والأماكن السياحية في سوريا.",
                    "/places"),
                "posts" => new SeoPage(
                    "Travel stories from Syria | قصص السفر - " + SeoSite.SiteName,
                    "Read travel stories, tips and discoveries shared by our community of explorers and content creators in Syria.",
                    "/posts"),
                "about" => new SeoPage(
                    "About us | من نحن - " + SeoSite.SiteName,
                    "A community platform bringing Syria's tourism treasures together, from Palmyra's columns to the alleys of Old Damascus.",
                    "/about"),
                "search" => new SeoPage(
                    "Search | بحث - " + SeoSite.SiteName,
                    "Search places, cities, hotels and stories across Syria.",
                    "/search", NoIndex: true),
                _ => DefaultPage(path)
            }, StatusCodes.Status200OK);
        }

        var id = segments[1].Trim().ToLowerInvariant();
        switch (root.ToLowerInvariant())
        {
            case "places":
                return await PlacePageAsync(id, siteUrl, db, ct);
            case "cities":
                return await CityPageAsync(id, siteUrl, db, ct);
            case "regions":
                return await RegionPageAsync(id, siteUrl, db, ct);
            default:
                return (DefaultPage(path), StatusCodes.Status200OK);
        }
    }

    private async Task<(SeoPage, int)> PlacePageAsync(string id, string siteUrl, ExplorerDbContext db, CancellationToken ct)
    {
        var place = await db.Places.AsNoTracking()
            .Where(p => p.Id == id)
            .Select(p => new
            {
                p.Id, p.Name, p.NameArabic, p.Description, p.Category, p.ImageUrl, p.Latitude, p.Longitude,
                CityName = p.City!.Name, CityNameArabic = p.City.NameArabic
            })
            .FirstOrDefaultAsync(ct);

        if (place is null) return (NotFoundPage($"/places/{id}"), StatusCodes.Status404NotFound);

        var rating = await db.Reviews.AsNoTracking()
            .Where(r => r.TargetType == TargetTypes.Place && r.TargetId == id)
            .GroupBy(r => 1)
            .Select(g => new { Count = g.Count(), Average = g.Average(r => (double)r.Rating) })
            .FirstOrDefaultAsync(ct);

        var path = $"/places/{Uri.EscapeDataString(place.Id)}";
        var description = Describe(place.Description, $"{place.NameArabic} - {place.Name}, {place.CityName}");
        var image = AbsoluteImage(place.ImageUrl, siteUrl);

        var jsonLd = new Dictionary<string, object?>
        {
            ["@context"] = "https://schema.org",
            ["@type"] = "TouristAttraction",
            ["name"] = place.Name,
            ["alternateName"] = place.NameArabic,
            ["description"] = description,
            ["image"] = image,
            ["url"] = siteUrl + path,
            ["address"] = new Dictionary<string, object?>
            {
                ["@type"] = "PostalAddress",
                ["addressLocality"] = place.CityName,
                ["addressCountry"] = "SY"
            }
        };
        if (place.Latitude is double lat && place.Longitude is double lng)
        {
            jsonLd["geo"] = new Dictionary<string, object?>
            {
                ["@type"] = "GeoCoordinates",
                ["latitude"] = lat,
                ["longitude"] = lng
            };
        }
        if (rating is { Count: > 0 })
        {
            jsonLd["aggregateRating"] = new Dictionary<string, object?>
            {
                ["@type"] = "AggregateRating",
                ["ratingValue"] = Math.Round(rating.Average, 1),
                ["reviewCount"] = rating.Count,
                ["bestRating"] = 5,
                ["worstRating"] = 1
            };
        }

        return (new SeoPage(
            $"{place.NameArabic} | {place.Name} - {place.CityName} - {SeoSite.SiteName}",
            description, path, image, "article", false, ToJsonLd(jsonLd)), StatusCodes.Status200OK);
    }

    private async Task<(SeoPage, int)> CityPageAsync(string id, string siteUrl, ExplorerDbContext db, CancellationToken ct)
    {
        var city = await db.Cities.AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new
            {
                c.Id, c.Name, c.NameArabic, c.Description, c.ImageUrl,
                RegionName = c.Region!.Name
            })
            .FirstOrDefaultAsync(ct);

        if (city is null) return (NotFoundPage($"/cities/{id}"), StatusCodes.Status404NotFound);

        var path = $"/cities/{Uri.EscapeDataString(city.Id)}";
        var description = Describe(city.Description, $"{city.NameArabic} - {city.Name}: places to visit, hotels and car rentals.");
        var image = AbsoluteImage(city.ImageUrl, siteUrl);

        var jsonLd = new Dictionary<string, object?>
        {
            ["@context"] = "https://schema.org",
            ["@type"] = "City",
            ["name"] = city.Name,
            ["alternateName"] = city.NameArabic,
            ["description"] = description,
            ["image"] = image,
            ["url"] = siteUrl + path,
            ["containedInPlace"] = new Dictionary<string, object?>
            {
                ["@type"] = "AdministrativeArea",
                ["name"] = city.RegionName
            }
        };

        return (new SeoPage(
            $"{city.NameArabic} | {city.Name} - {SeoSite.SiteName}",
            description, path, image, "article", false, ToJsonLd(jsonLd)), StatusCodes.Status200OK);
    }

    private async Task<(SeoPage, int)> RegionPageAsync(string id, string siteUrl, ExplorerDbContext db, CancellationToken ct)
    {
        var region = await db.Regions.AsNoTracking()
            .Where(r => r.Id == id)
            .Select(r => new { r.Id, r.Name, r.NameArabic, r.Description, r.ImageUrl })
            .FirstOrDefaultAsync(ct);

        if (region is null) return (NotFoundPage($"/regions/{id}"), StatusCodes.Status404NotFound);

        var path = $"/regions/{Uri.EscapeDataString(region.Id)}";
        var description = Describe(region.Description, $"{region.NameArabic} - {region.Name}: cities, landmarks and travel tips.");
        var image = AbsoluteImage(region.ImageUrl, siteUrl);

        var jsonLd = new Dictionary<string, object?>
        {
            ["@context"] = "https://schema.org",
            ["@type"] = "AdministrativeArea",
            ["name"] = region.Name,
            ["alternateName"] = region.NameArabic,
            ["description"] = description,
            ["image"] = image,
            ["url"] = siteUrl + path,
            ["containedInPlace"] = new Dictionary<string, object?> { ["@type"] = "Country", ["name"] = "Syria" }
        };

        return (new SeoPage(
            $"{region.NameArabic} | {region.Name} - {SeoSite.SiteName}",
            description, path, image, "article", false, ToJsonLd(jsonLd)), StatusCodes.Status200OK);
    }

    // ---- static pages -----------------------------------------------------------------------

    private static SeoPage HomePage(string siteUrl)
    {
        var jsonLd = new Dictionary<string, object?>
        {
            ["@context"] = "https://schema.org",
            ["@type"] = "WebSite",
            ["name"] = SeoSite.SiteName,
            ["url"] = siteUrl + "/",
            ["inLanguage"] = new[] { "ar", "en" },
            ["potentialAction"] = new Dictionary<string, object?>
            {
                ["@type"] = "SearchAction",
                ["target"] = siteUrl + "/search?q={search_term_string}",
                ["query-input"] = "required name=search_term_string"
            }
        };

        return new SeoPage(
            "Discover Syria | استكشف سوريا - Ancient wonders & cultural heritage",
            "Explore Syria's UNESCO World Heritage sites, ancient cities and rich cultural heritage. Plan your trip through Damascus, Aleppo, Palmyra and more. استكشف مواقع التراث العالمي والمدن العريقة في سوريا.",
            "/", null, "website", false, ToJsonLd(jsonLd));
    }

    private static SeoPage DefaultPage(string path) => new(
        SeoSite.SiteName + " | استكشف سوريا",
        "Explore Syria's ancient cities, landmarks and cultural heritage. استكشف المدن العريقة والمعالم السياحية في سوريا.",
        string.IsNullOrWhiteSpace(path) ? "/" : path);

    private static SeoPage NotFoundPage(string path) => new(
        "Page not found | الصفحة غير موجودة - " + SeoSite.SiteName,
        "The page you are looking for does not exist.",
        path, NoIndex: true);

    // ---- HTML injection ---------------------------------------------------------------------

    private static string Inject(string template, SeoPage page, string siteUrl)
    {
        var canonical = siteUrl + (page.Path.StartsWith('/') ? page.Path : "/" + page.Path);
        var image = page.ImageUrl ?? siteUrl + "/favicon.jpg";
        var title = WebUtility.HtmlEncode(page.Title);
        var description = WebUtility.HtmlEncode(page.Description);

        var tags = new StringBuilder();
        tags.AppendLine($"    <title>{title}</title>");
        tags.AppendLine($"    <meta name=\"description\" content=\"{description}\" />");
        tags.AppendLine(page.NoIndex
            ? "    <meta name=\"robots\" content=\"noindex, nofollow\" />"
            : "    <meta name=\"robots\" content=\"index, follow, max-image-preview:large\" />");
        tags.AppendLine($"    <link rel=\"canonical\" href=\"{WebUtility.HtmlEncode(canonical)}\" />");
        tags.AppendLine($"    <meta property=\"og:site_name\" content=\"{WebUtility.HtmlEncode(SeoSite.SiteName)}\" />");
        tags.AppendLine($"    <meta property=\"og:type\" content=\"{page.OgType}\" />");
        tags.AppendLine($"    <meta property=\"og:title\" content=\"{title}\" />");
        tags.AppendLine($"    <meta property=\"og:description\" content=\"{description}\" />");
        tags.AppendLine($"    <meta property=\"og:url\" content=\"{WebUtility.HtmlEncode(canonical)}\" />");
        tags.AppendLine($"    <meta property=\"og:image\" content=\"{WebUtility.HtmlEncode(image)}\" />");
        tags.AppendLine("    <meta property=\"og:locale\" content=\"ar_SY\" />");
        tags.AppendLine("    <meta property=\"og:locale:alternate\" content=\"en_US\" />");
        tags.AppendLine("    <meta name=\"twitter:card\" content=\"summary_large_image\" />");
        tags.AppendLine($"    <meta name=\"twitter:title\" content=\"{title}\" />");
        tags.AppendLine($"    <meta name=\"twitter:description\" content=\"{description}\" />");
        tags.AppendLine($"    <meta name=\"twitter:image\" content=\"{WebUtility.HtmlEncode(image)}\" />");
        if (!string.IsNullOrWhiteSpace(page.JsonLd))
            tags.AppendLine($"    <script type=\"application/ld+json\">{page.JsonLd}</script>");

        var html = TitleTag.Replace(template, string.Empty);
        html = DescriptionTag.Replace(html, string.Empty);
        html = OpenGraphTags.Replace(html, string.Empty);

        var headEnd = html.IndexOf("</head>", StringComparison.OrdinalIgnoreCase);
        return headEnd < 0 ? html : html.Insert(headEnd, tags.ToString());
    }

    // ---- helpers ----------------------------------------------------------------------------

    private async Task<string> LoadTemplateAsync(string indexPath, CancellationToken ct)
    {
        var stamp = File.GetLastWriteTimeUtc(indexPath);
        if (_template is not null && stamp == _templateStamp) return _template;

        var text = await File.ReadAllTextAsync(indexPath, ct);
        _template = text;
        _templateStamp = stamp;
        return text;
    }

    /// <summary>One clean sentence for the meta description (collapsed whitespace, cut at a word boundary).</summary>
    public static string Describe(string? text, string fallback)
    {
        var flat = Whitespace.Replace((text ?? string.Empty).Trim(), " ");
        if (flat.Length == 0) return fallback;
        if (flat.Length <= MaxDescriptionLength) return flat;

        var cut = flat[..MaxDescriptionLength];
        var lastSpace = cut.LastIndexOf(' ');
        if (lastSpace > MaxDescriptionLength / 2) cut = cut[..lastSpace];
        return cut.TrimEnd(',', '.', ';', ':', '-', ' ') + "…";
    }

    private static string? AbsoluteImage(string? imageUrl, string siteUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl)) return null;
        var value = imageUrl.Trim();

        if (value.StartsWith("/uploads/", StringComparison.Ordinal)) return siteUrl + value;
        if (Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps) return value;
        return null;
    }

    /// <summary>Serialises JSON-LD and neutralises "&lt;" so the data can never close the script tag.</summary>
    private static string ToJsonLd(Dictionary<string, object?> data)
    {
        var options = new JsonSerializerOptions { DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull };
        return JsonSerializer.Serialize(data, options).Replace("<", "\\u003c", StringComparison.Ordinal);
    }
}
