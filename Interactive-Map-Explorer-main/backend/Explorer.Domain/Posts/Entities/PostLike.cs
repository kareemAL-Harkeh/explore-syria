// Explorer.Domain/Posts/Entities/PostLike.cs
namespace Explorer.Domain.Posts.Entities;

public class PostLike
{
    public Guid PostId { get; private set; }
    public string UserId { get; private set; } = null!;
    public DateTime LikedAt { get; private set; }

    private PostLike() { }

    public PostLike(Guid postId, string userId)
    {
        PostId = postId;
        UserId = userId;
        LikedAt = DateTime.UtcNow;
    }
}