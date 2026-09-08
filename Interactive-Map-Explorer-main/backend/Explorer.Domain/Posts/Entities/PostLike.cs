namespace Explorer.Domain.Posts.Entities;

public class PostLike
{
    public Guid PostId { get; private set; }
    public string UserId { get; private set; } = null!;
    public DateTime LikedAt { get; private set; }

    private PostLike() { }

    public PostLike(Guid postId, string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("UserId is required for liking a post.", nameof(userId));

        PostId = postId;
        UserId = userId;
        LikedAt = DateTime.UtcNow;
    }
}