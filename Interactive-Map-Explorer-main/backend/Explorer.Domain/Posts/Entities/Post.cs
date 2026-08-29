// Explorer.Domain/Posts/Entities/Post.cs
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

    // 🌟 ربط حقيقي بجدول Regions بدل تخزين اسم نصي حر (RegionName سابقاً)
    public string? RegionId { get; private set; }
    public virtual Region? Region { get; private set; }

    // 🌟 فئة المنشور (تاريخية / أثرية / طبيعية / دينية / قلاع...) — نفس فكرة Place.Category
    public string? Category { get; private set; }

    public DateTime CreatedAt { get; private set; }

    // كبسلة حماية القوائم (Encapsulation)
    private readonly List<Comment> _comments = new();
    public virtual IReadOnlyCollection<Comment> Comments => _comments.AsReadOnly();

    private readonly List<PostLike> _likes = new();
    public virtual IReadOnlyCollection<PostLike> Likes => _likes.AsReadOnly();

    private Post() { }

    // مصنع إنشاء المنشور الأساسي
    public Post(string title, string content, string imageUrl, string authorId, string authorName, string? regionId, string? category)
    {
        if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("title_required");
        if (string.IsNullOrWhiteSpace(content)) throw new ArgumentException("content_required");

        Id = Guid.NewGuid();
        Title = title;
        Content = content;
        ImageUrl = imageUrl;
        AuthorId = authorId;
        AuthorName = authorName;
        RegionId = regionId;
        Category = category;
        CreatedAt = DateTime.UtcNow;
    }

    // 🌟 جديد: تعديل تفاصيل المنشور — تحتاجه UpdatePostCommand (مش مرفوع لعندي، بس المنطق لازم يكون بالدومين مش بالـ handler)
    public void UpdateDetails(string title, string content, string imageUrl, string? regionId, string? category)
    {
        if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("title_required");
        if (string.IsNullOrWhiteSpace(content)) throw new ArgumentException("content_required");

        Title = title;
        Content = content;
        ImageUrl = imageUrl;
        RegionId = regionId;
        Category = category;
    }

    // 🌟 ميثود ذكية لإضافة تعليق عبر جذر الدومين
    public void AddComment(string userId, string userName, string text)
    {
        var comment = new Comment(this.Id, userId, userName, text);
        _comments.Add(comment);
    }

    // 🌟 ميثود ذكية لعمل لايك أو إلغائه تلقائياً (Toggle) لمنع التكرار
    public void ToggleLike(string userId)
    {
        var existingLike = _likes.FirstOrDefault(l => l.UserId == userId);
        if (existingLike is not null)
        {
            _likes.Remove(existingLike); // إلغاء اللايك إذا كان موجوداً مسبقاً
        }
        else
        {
            _likes.Add(new PostLike(Id, userId)); // إضافة لايك جديد
        }
    }

    public void RemoveComment(Guid commentId)
    {
        var comment = _comments.FirstOrDefault(c => c.Id == commentId);
        if (comment is null)
        {
            throw new KeyNotFoundException("comment_not_found");
        }

        _comments.Remove(comment);
    }
}
