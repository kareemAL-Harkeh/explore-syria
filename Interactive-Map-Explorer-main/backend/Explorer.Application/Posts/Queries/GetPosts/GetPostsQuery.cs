using MediatR;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Queries.GetPosts;

public record GetPostsQuery(string? CurrentUserId) : IRequest<List<PostDto>>;

public class GetPostsQueryHandler : IRequestHandler<GetPostsQuery, List<PostDto>>
{
    private readonly IPostRepository _postRepository; // 🌟 حقن الريبو البديل للـ DbContext

    public GetPostsQueryHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<List<PostDto>> Handle(GetPostsQuery request, CancellationToken cancellationToken)
    {
        var posts = await _postRepository.GetAllAsync(cancellationToken); // بيرجع Region محمّلة (Include بالريبو)

        return posts.Select(p => new PostDto(
            p.Id,
            p.Title,
            p.Content,
            p.ImageUrl,
            p.AuthorId,
            p.AuthorName,
            p.RegionId,
            p.Region?.NameArabic, // 🌟 اسم المنطقة صار محلول من العلاقة الحقيقية مش نص مخزن
            p.Category,
            p.CreatedAt,
            p.Likes.Count,
            request.CurrentUserId != null && p.Likes.Any(l => l.UserId == request.CurrentUserId),
            p.Comments.Select(c => new CommentDto(c.Id, c.UserId, c.UserName, c.Text, c.CreatedAt))
                      .OrderBy(c => c.CreatedAt)
                      .ToList()
        )).ToList();
    }
}
