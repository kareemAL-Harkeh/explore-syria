namespace Explorer.Domain.Notifications.Entities;

public static class NotificationTypes
{
    public const string Like = "Like";
    public const string Comment = "Comment";
    public const string Follow = "Follow";

    public static bool IsValid(string? type) => type is Like or Comment or Follow;
}

/// <summary>An in-app notification about a like, a comment or a new follower.</summary>
public class Notification
{
    public Guid Id { get; private set; }
    public string RecipientId { get; private set; } = null!;
    public string ActorId { get; private set; } = null!;
    public string ActorName { get; private set; } = null!;
    public string Type { get; private set; } = null!;
    public Guid? PostId { get; private set; }
    public string? PostTitle { get; private set; }
    public bool IsRead { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? ReadAt { get; private set; }

    private Notification() { } // EF Core

    public Notification(string recipientId, string actorId, string actorName, string type, Guid? postId, string? postTitle)
    {
        if (string.IsNullOrWhiteSpace(recipientId)) throw new ArgumentException("Recipient is required.", nameof(recipientId));
        if (string.IsNullOrWhiteSpace(actorId)) throw new ArgumentException("Actor is required.", nameof(actorId));
        if (recipientId == actorId) throw new ArgumentException("Users are not notified about their own actions.", nameof(actorId));
        if (!NotificationTypes.IsValid(type)) throw new ArgumentException("Unsupported notification type.", nameof(type));
        if (type != NotificationTypes.Follow && postId is null)
            throw new ArgumentException("Like and comment notifications need a post.", nameof(postId));

        Id = Guid.NewGuid();
        RecipientId = recipientId;
        ActorId = actorId;
        ActorName = string.IsNullOrWhiteSpace(actorName) ? "Explorer" : actorName.Trim();
        Type = type;
        PostId = postId;
        PostTitle = string.IsNullOrWhiteSpace(postTitle) ? null : postTitle.Trim();
        CreatedAt = DateTime.UtcNow;
    }

    public void MarkRead()
    {
        if (IsRead) return;
        IsRead = true;
        ReadAt = DateTime.UtcNow;
    }
}
