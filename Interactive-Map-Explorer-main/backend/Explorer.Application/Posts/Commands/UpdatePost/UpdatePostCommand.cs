using MediatR;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Commands.UpdatePost;

// 🌟 RegionName صار RegionId، وأضفنا Category
public record UpdatePostCommand(
    Guid Id,
    string Title,
    string Content,
    string ImageUrl,
    string? RegionId,
    string? Category,
    string CurrentUserId,
    string CurrentUserRole
) : IRequest<bool>;

public class UpdatePostCommandHandler : IRequestHandler<UpdatePostCommand, bool>
{
    private readonly IPostRepository _postRepository;

    public UpdatePostCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<bool> Handle(UpdatePostCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.Id, cancellationToken);
        if (post == null) throw new KeyNotFoundException("المنشور غير موجود.");

        if (post.AuthorId != request.CurrentUserId && request.CurrentUserRole != "Admin")
            throw new UnauthorizedAccessException("ليس لديك صلاحية لتعديل هذا المنشور.");

        // 🌟 صار التعديل عبر ميثود دومين حقيقية (UpdateDetails) بدل الـ reflection القديمة —
        // نفس التحقق من صحة العنوان/المحتوى صار داخل الـ Entity نفسه
        post.UpdateDetails(request.Title, request.Content, request.ImageUrl, request.RegionId, request.Category);

        _postRepository.Update(post);
        await _postRepository.SaveChangesAsync(cancellationToken);
        return true;
    }
}
