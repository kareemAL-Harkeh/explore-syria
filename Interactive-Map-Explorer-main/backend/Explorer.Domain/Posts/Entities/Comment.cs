// Explorer.Domain/Posts/Entities/Comment.cs
namespace Explorer.Domain.Posts.Entities;

public class Comment
{
    public Guid Id { get; private set; }
    public Guid PostId { get; private set; }
    public string UserId { get; private set; } = null!;
    public string UserName { get; private set; } = null!;
    public string Text { get; private set; } = null!;
    public DateTime CreatedAt { get; private set; }

    // كونسركتور فارغ مطلوب حصراً للـ EF Core لإعادة بناء الكائن من قاعدة البيانات
    private Comment() { }

    // الكونسركتور الرسمي لإنشاء تعليق جديد بأمان
    public Comment(Guid postId, string userId, string userName, string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            throw new ArgumentException("text_cannot_be_empty");

        Id = Guid.NewGuid();
        PostId = postId;
        UserId = userId;
        UserName = userName;
        Text = text;
        CreatedAt = DateTime.UtcNow;
    }
}