using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Repositories;
using MediatR;

namespace Explorer.Application.Posts.Commands.DeletePost;

public record DeletePostCommand(Guid Id, string CurrentUserId, string CurrentUserRole) : IRequest<bool>;

public class DeletePostCommandHandler : IRequestHandler<DeletePostCommand, bool>
{
    private readonly IPostRepository _postRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeletePostCommandHandler(IPostRepository postRepository, IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeletePostCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.Id, cancellationToken);
        if (post is null) throw new KeyNotFoundException("المنشور غير موجود بالفعل.");

        if (post.AuthorId != request.CurrentUserId && request.CurrentUserRole != "Admin")
            throw new UnauthorizedAccessException("ليس لديك صلاحية لحذف هذا المنشور.");

        _postRepository.Delete(post);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}