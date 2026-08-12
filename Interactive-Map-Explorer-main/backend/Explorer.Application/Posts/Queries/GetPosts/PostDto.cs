namespace Explorer.Application.Posts.Queries.GetPosts;

public record CommentDto(Guid Id, string UserId, string UserName, string Text, DateTime CreatedAt);

public record PostDto(
    Guid Id, 
    string Title, 
    string Content, 
    string ImageUrl, 
    string AuthorId, 
    string AuthorName, 
    string? RegionName, 
    DateTime CreatedAt,
    int LikesCount,
    bool HasLiked,
    List<CommentDto> Comments
);