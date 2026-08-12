using MediatR;
using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Commands.UpdatePost;

public record UpdatePostCommand(Guid Id, string Title, string Content, string ImageUrl, string? RegionName, string CurrentUserId, string CurrentUserRole) : IRequest<bool>;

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

        if (string.IsNullOrWhiteSpace(request.Title)) throw new ArgumentException("العنوان مطلوب.");
        if (string.IsNullOrWhiteSpace(request.Content)) throw new ArgumentException("المحتوى مطلوب.");

        typeof(Post).GetProperty(nameof(Post.Title))?.SetValue(post, request.Title);
        typeof(Post).GetProperty(nameof(Post.Content))?.SetValue(post, request.Content);
        typeof(Post).GetProperty(nameof(Post.ImageUrl))?.SetValue(post, request.ImageUrl);
        typeof(Post).GetProperty(nameof(Post.RegionName))?.SetValue(post, request.RegionName);

        _postRepository.Update(post);
        await _postRepository.SaveChangesAsync(cancellationToken);
        return true;
    }
}