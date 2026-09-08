using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Repositories;
using MediatR;

namespace Explorer.Application.Posts.Commands.UpdatePost;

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
    private readonly IUnitOfWork _unitOfWork;

    public UpdatePostCommandHandler(IPostRepository postRepository, IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(UpdatePostCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.Id, cancellationToken);
        if (post is null) throw new KeyNotFoundException("المنشور غير موجود.");

        if (post.AuthorId != request.CurrentUserId && request.CurrentUserRole != "Admin")
            throw new UnauthorizedAccessException("ليس لديك صلاحية لتعديل هذا المنشور.");

        post.UpdateDetails(request.Title, request.Content, request.ImageUrl, request.RegionId, request.Category);

        _postRepository.Update(post);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}