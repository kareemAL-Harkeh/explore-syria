using MediatR;
using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Commands.CreatePost;

// 🌟 RegionName صار RegionId (لازم يطابق Id حقيقي بجدول Regions)، وأضفنا Category
public record CreatePostCommand(
    string Title,
    string Content,
    string ImageUrl,
    string AuthorId,
    string AuthorName,
    string? RegionId,
    string? Category
) : IRequest<Guid>;

public class CreatePostCommandHandler : IRequestHandler<CreatePostCommand, Guid>
{
    private readonly IPostRepository _postRepository;

    // 💡 إذا عندكن IRegionRepository جاهز (بنفس نمط IPostRepository)، حقنوه هون
    // وتحققوا إنو الـ RegionId موجود فعلاً قبل الإنشاء، متل:
    //
    // private readonly IRegionRepository _regionRepository;
    //
    // public CreatePostCommandHandler(IPostRepository postRepository, IRegionRepository regionRepository)
    // {
    //     _postRepository = postRepository;
    //     _regionRepository = regionRepository;
    // }
    //
    // وبالـ Handle، قبل الإنشاء:
    // if (request.RegionId is not null && !await _regionRepository.ExistsAsync(request.RegionId, cancellationToken))
    //     throw new KeyNotFoundException("region_not_found");
    //
    // بدون هالتحقق، أي RegionId غلط رح ينكشف بس وقت الـ SaveChanges (FK violation) —
    // شغال، بس رسالة الخطأ أوضح إذا تحققنا مبكراً.

    public CreatePostCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<Guid> Handle(CreatePostCommand request, CancellationToken cancellationToken)
    {
        var post = new Post(
            request.Title,
            request.Content,
            request.ImageUrl,
            request.AuthorId,
            request.AuthorName,
            request.RegionId,
            request.Category
        );

        _postRepository.Add(post);
        await _postRepository.SaveChangesAsync(cancellationToken);

        return post.Id;
    }
}
