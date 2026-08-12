using MediatR;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Commands.DeletePost;

public record DeletePostCommand(Guid Id, string CurrentUserId, string CurrentUserRole) : IRequest<bool>;

public class DeletePostCommandHandler : IRequestHandler<DeletePostCommand, bool>
{
    private readonly IPostRepository _postRepository;

    public DeletePostCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<bool> Handle(DeletePostCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.Id, cancellationToken);
        if (post == null) throw new KeyNotFoundException("المنشور غير موجود بالفعل.");

        if (post.AuthorId != request.CurrentUserId && request.CurrentUserRole != "Admin")
            throw new UnauthorizedAccessException("ليس لديك صلاحية لحذف هذا المنشور.");

        _postRepository.Delete(post);
        await _postRepository.SaveChangesAsync(cancellationToken);
        return true;
    }
}