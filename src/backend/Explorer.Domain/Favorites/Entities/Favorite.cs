namespace Explorer.Domain.Favorites.Entities;

/// <summary>A place or hotel saved by a signed-in user.</summary>
public class Favorite
{
    public Guid Id { get; private set; }
    public string UserId { get; private set; } = null!;
    public string TargetType { get; private set; } = null!;
    public string TargetId { get; private set; } = null!;
    public DateTime CreatedAt { get; private set; }

    private Favorite() { } // EF Core

    public Favorite(string userId, string targetType, string targetId)
    {
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("User is required.", nameof(userId));
        if (string.IsNullOrWhiteSpace(targetId)) throw new ArgumentException("Target is required.", nameof(targetId));

        Id = Guid.NewGuid();
        UserId = userId;
        TargetType = Common.TargetTypes.Normalize(targetType)
            ?? throw new ArgumentException("Unsupported target type.", nameof(targetType));
        TargetId = targetId.Trim().ToLowerInvariant();
        CreatedAt = DateTime.UtcNow;
    }
}
