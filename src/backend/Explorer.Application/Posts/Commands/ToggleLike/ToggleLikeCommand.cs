using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Repositories;
using MediatR;

namespace Explorer.Application.Posts.Commands.ToggleLike;

public record ToggleLikeCommand(Guid PostId, string UserId) : IRequest<bool>;

public class ToggleLikeCommandHandler : IRequestHandler<ToggleLikeCommand, bool>
{
    private readonly IPostRepository _postRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ToggleLikeCommandHandler(IPostRepository postRepository, IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(ToggleLikeCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.PostId, cancellationToken);
        if (post is null) throw new KeyNotFoundException("Post not found");

        post.ToggleLike(request.UserId);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}