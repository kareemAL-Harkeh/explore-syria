namespace Explorer.Application.Posts.Queries.GetPosts;

public record CommentDto(Guid Id, string UserId, string UserName, string Text, DateTime CreatedAt);

// 🌟 RegionName هلق اسم محلول (من Region.NameArabic) مش نص مخزن حرفياً + RegionId + Category جدد
public record PostDto(
    Guid Id,
    string Title,
    string Content,
    string ImageUrl,
    string AuthorId,
    string AuthorName,
    string? RegionId,
    string? RegionName,
    string? Category,
    DateTime CreatedAt,
    int LikesCount,
    bool HasLiked,
    List<CommentDto> Comments
);
