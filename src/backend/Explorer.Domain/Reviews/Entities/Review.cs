namespace Explorer.Domain.Reviews.Entities;

/// <summary>A star rating, an optional comment and optional photos for a place or hotel.</summary>
public class Review
{
    public const int MaxCommentLength = 2000;
    public const int MaxImages = 4;
    public const string ImageUrlPrefix = "/uploads/reviews/";

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = null!;
    public string UserName { get; private set; } = null!;
    public string TargetType { get; private set; } = null!;
    public string TargetId { get; private set; } = null!;
    public int Rating { get; private set; }
    public string? Comment { get; private set; }
    public string[] ImageUrls { get; private set; } = Array.Empty<string>();
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private Review() { } // EF Core

    public Review(
        string userId,
        string userName,
        string targetType,
        string targetId,
        int rating,
        string? comment,
        IEnumerable<string>? imageUrls)
    {
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("User is required.", nameof(userId));
        if (string.IsNullOrWhiteSpace(targetId)) throw new ArgumentException("Target is required.", nameof(targetId));

        Id = Guid.NewGuid();
        UserId = userId;
        UserName = string.IsNullOrWhiteSpace(userName) ? "Explorer" : userName.Trim();
        TargetType = Common.TargetTypes.Normalize(targetType)
            ?? throw new ArgumentException("Unsupported target type.", nameof(targetType));
        TargetId = targetId.Trim().ToLowerInvariant();
        CreatedAt = DateTime.UtcNow;

        Apply(rating, comment, imageUrls);
    }

    public void Update(int rating, string? comment, IEnumerable<string>? imageUrls) => Apply(rating, comment, imageUrls);

    private void Apply(int rating, string? comment, IEnumerable<string>? imageUrls)
    {
        if (rating is < 1 or > 5) throw new ArgumentOutOfRangeException(nameof(rating), "Rating must be between 1 and 5.");

        var cleanComment = string.IsNullOrWhiteSpace(comment) ? null : comment.Trim();
        if (cleanComment is { Length: > MaxCommentLength })
            throw new ArgumentException($"Comment must not exceed {MaxCommentLength} characters.", nameof(comment));

        var images = (imageUrls ?? Array.Empty<string>())
            .Where(url => !string.IsNullOrWhiteSpace(url))
            .Select(url => url.Trim())
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        if (images.Length > MaxImages)
            throw new ArgumentException($"A review can include at most {MaxImages} photos.", nameof(imageUrls));

        foreach (var url in images)
        {
            // Only photos uploaded through our own endpoint are allowed (no external tracking URLs).
            if (!url.StartsWith(ImageUrlPrefix, StringComparison.Ordinal) || url.Contains("..", StringComparison.Ordinal))
                throw new ArgumentException("Review photos must be uploaded through the site.", nameof(imageUrls));
        }

        Rating = rating;
        Comment = cleanComment;
        ImageUrls = images;
        UpdatedAt = DateTime.UtcNow;
    }
}
