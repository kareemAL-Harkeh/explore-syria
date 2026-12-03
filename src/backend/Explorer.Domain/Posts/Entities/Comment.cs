namespace Explorer.Domain.Posts.Entities;

public class Comment
{
    public Guid Id { get; private set; }
    public Guid PostId { get; private set; }
    public string UserId { get; private set; } = null!;
    public string UserName { get; private set; } = null!;
    public string Text { get; private set; } = null!;
    public DateTime CreatedAt { get; private set; }

    private Comment() { }

    public Comment(Guid postId, string userId, string userName, string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            throw new ArgumentException("Comment text cannot be empty.", nameof(text));

        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("UserId is required.", nameof(userId));

        Id = Guid.NewGuid();
        PostId = postId;
        UserId = userId;
        UserName = userName;
        Text = text.Trim();
        CreatedAt = DateTime.UtcNow;
    }
}