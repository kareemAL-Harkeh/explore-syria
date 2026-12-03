using Explorer.Domain.Common.ValueObjects;
using Explorer.Domain.Regions.Entities;

namespace Explorer.Domain.Posts.Entities;

public class Post
{
    public Guid Id { get; private set; }
    public string Title { get; private set; } = null!;
    public string Content { get; private set; } = null!;
    public string ImageUrl { get; private set; } = null!;
    public string AuthorId { get; private set; } = null!;
    public string AuthorName { get; private set; } = null!;

    public string? RegionId { get; private set; }
    public virtual Region? Region { get; private set; }

    public string? Category { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private readonly List<Comment> _comments = new();
    public virtual IReadOnlyCollection<Comment> Comments => _comments.AsReadOnly();

    private readonly List<PostLike> _likes = new();
    public virtual IReadOnlyCollection<PostLike> Likes => _likes.AsReadOnly();

    private Post() { }

    public Post(string title, string content, string imageUrl, string authorId, string authorName, string? regionId, string? category)
    {
        Id = Guid.NewGuid();
        AuthorId = authorId ?? throw new ArgumentNullException(nameof(authorId));
        AuthorName = authorName ?? throw new ArgumentNullException(nameof(authorName));
        CreatedAt = DateTime.UtcNow;

        UpdateDetails(title, content, imageUrl, regionId, category);
    }

    public void UpdateDetails(string title, string content, string imageUrl, string? regionId, string? category)
    {
        if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("Post title is required.", nameof(title));
        if (string.IsNullOrWhiteSpace(content)) throw new ArgumentException("Post content is required.", nameof(content));

        Title = title.Trim();
        Content = content.Trim();
        ImageUrl = imageUrl;
        RegionId = string.IsNullOrWhiteSpace(regionId) ? null : regionId.ToLowerInvariant();
        Category = string.IsNullOrWhiteSpace(category) ? null : new Category(category).Value;
    }

    public void AddComment(string userId, string userName, string text)
    {
        var comment = new Comment(Id, userId, userName, text);
        _comments.Add(comment);
    }

    public void RemoveComment(Guid commentId, string requestedByUserId)
    {
        var comment = _comments.FirstOrDefault(c => c.Id == commentId)
            ?? throw new KeyNotFoundException("Comment not found.");

        if (comment.UserId != requestedByUserId && AuthorId != requestedByUserId)
            throw new UnauthorizedAccessException("You are not authorized to delete this comment.");

        _comments.Remove(comment);
    }

    public void ToggleLike(string userId)
    {
        var existingLike = _likes.FirstOrDefault(l => l.UserId == userId);
        if (existingLike is not null)
        {
            _likes.Remove(existingLike);
        }
        else
        {
            _likes.Add(new PostLike(Id, userId));
        }
    }
}