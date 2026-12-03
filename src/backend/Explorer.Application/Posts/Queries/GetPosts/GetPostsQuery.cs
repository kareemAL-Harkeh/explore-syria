using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;
using MediatR;

namespace Explorer.Application.Posts.Queries.GetPosts;

public record GetPostsQuery(string? CurrentUserId, int Page = 1, int PageSize = 50) : IRequest<IReadOnlyList<PostDto>>;

public class GetPostsQueryHandler : IRequestHandler<GetPostsQuery, IReadOnlyList<PostDto>>
{
    private readonly IPostRepository _postRepository;

    public GetPostsQueryHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<IReadOnlyList<PostDto>> Handle(GetPostsQuery request, CancellationToken cancellationToken)
    {
        var page = Math.Max(1, request.Page);
        var pageSize = Math.Clamp(request.PageSize, 1, 100);

        var posts = await _postRepository.GetPagedAsync((page - 1) * pageSize, pageSize, cancellationToken);
        return posts.Select(p => p.ToDto(request.CurrentUserId)).ToList();
    }
}

public static class PostMappingExtensions
{
    public static PostDto ToDto(this Post post, string? currentUserId)
    {
        return new PostDto(
            post.Id,
            post.Title,
            post.Content,
            post.ImageUrl,
            post.AuthorId,
            post.AuthorName,
            post.RegionId,
            post.Region?.NameArabic,
            post.Category,
            post.CreatedAt,
            post.Likes.Count,
            currentUserId != null && post.Likes.Any(l => l.UserId == currentUserId),
            post.Comments.Select(c => new CommentDto(c.Id, c.UserId, c.UserName, c.Text, c.CreatedAt))
                         .OrderBy(c => c.CreatedAt)
                         .ToList()
        );
    }
}