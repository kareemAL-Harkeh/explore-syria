namespace Explorer.Domain.Social.Entities;

public class UserFollow
{
    public string FollowerId { get; private set; } = null!;
    public string FollowedId { get; private set; } = null!;
    public DateTime CreatedAt { get; private set; }

    private UserFollow() { }

    public UserFollow(string followerId, string followedId)
    {
        if (string.IsNullOrWhiteSpace(followerId)) throw new ArgumentException("Follower is required.", nameof(followerId));
        if (string.IsNullOrWhiteSpace(followedId)) throw new ArgumentException("Followed user is required.", nameof(followedId));
        if (followerId == followedId) throw new ArgumentException("Users cannot follow themselves.", nameof(followedId));
        FollowerId = followerId;
        FollowedId = followedId;
        CreatedAt = DateTime.UtcNow;
    }
}
