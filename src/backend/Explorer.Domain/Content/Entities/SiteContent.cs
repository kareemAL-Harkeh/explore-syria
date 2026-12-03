namespace Explorer.Domain.Content.Entities;

/// <summary>Admin-managed editorial content used by the homepage.</summary>
public class SiteContent
{
    public Guid Id { get; private set; }
    public string ContentType { get; private set; } = null!; // HeroStory | SeasonalRecommendation
    public string Title { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public string? Tag { get; private set; }
    public string? Accent { get; private set; }
    public string? ImageUrl { get; private set; }
    public string? Season { get; private set; } // summer | winter
    public string? RegionId { get; private set; }
    public int SortOrder { get; private set; }
    public bool IsPublished { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private SiteContent() { }

    public SiteContent(string contentType, string title, string description, string? tag, string? accent,
        string? imageUrl, string? season, string? regionId, int sortOrder, bool isPublished)
    {
        Id = Guid.NewGuid();
        CreatedAt = DateTime.UtcNow;
        Update(contentType, title, description, tag, accent, imageUrl, season, regionId, sortOrder, isPublished);
    }

    public void Update(string contentType, string title, string description, string? tag, string? accent,
        string? imageUrl, string? season, string? regionId, int sortOrder, bool isPublished)
    {
        if (contentType is not ("HeroStory" or "SeasonalRecommendation"))
            throw new ArgumentException("Unsupported content type.", nameof(contentType));
        if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("Title is required.", nameof(title));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Description is required.", nameof(description));
        if (title.Trim().Length > 200) throw new ArgumentException("Title must be 200 characters or fewer.", nameof(title));
        if (tag?.Length > 80) throw new ArgumentException("Tag must be 80 characters or fewer.", nameof(tag));
        if (imageUrl?.Length > 500) throw new ArgumentException("Image URL must be 500 characters or fewer.", nameof(imageUrl));
        if (regionId?.Length > 100) throw new ArgumentException("Region id must be 100 characters or fewer.", nameof(regionId));
        if (sortOrder < 0) throw new ArgumentException("Sort order cannot be negative.", nameof(sortOrder));
        if (contentType == "SeasonalRecommendation" && season is not ("summer" or "winter"))
            throw new ArgumentException("Seasonal recommendations require summer or winter season.", nameof(season));
        if (!string.IsNullOrWhiteSpace(imageUrl) && !IsSafeImageUrl(imageUrl))
            throw new ArgumentException("Image URL must be HTTPS or a safe local path.", nameof(imageUrl));

        ContentType = contentType;
        Title = title.Trim();
        Description = description.Trim();
        Tag = string.IsNullOrWhiteSpace(tag) ? null : tag.Trim();
        Accent = IsHexColor(accent) ? accent!.Trim() : "#A6432E";
        ImageUrl = string.IsNullOrWhiteSpace(imageUrl) ? null : imageUrl.Trim();
        Season = contentType == "SeasonalRecommendation" ? season : null;
        RegionId = string.IsNullOrWhiteSpace(regionId) ? null : regionId.Trim().ToLowerInvariant();
        SortOrder = sortOrder;
        IsPublished = isPublished;
        UpdatedAt = DateTime.UtcNow;
    }

    private static bool IsSafeImageUrl(string value) =>
        (value.StartsWith("/", StringComparison.Ordinal) && !value.StartsWith("//", StringComparison.Ordinal) && !value.Contains("..", StringComparison.Ordinal))
        || (Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps);

    private static bool IsHexColor(string? value) =>
        value is { Length: 7 } && value[0] == '#' && value.Skip(1).All(Uri.IsHexDigit);
}
