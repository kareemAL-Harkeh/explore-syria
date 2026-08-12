using MediatR;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Commands.ToggleLike;

public record ToggleLikeCommand(Guid PostId, string UserId) : IRequest<bool>;

public class ToggleLikeCommandHandler : IRequestHandler<ToggleLikeCommand, bool>
{
    private readonly IPostRepository _postRepository;

    public ToggleLikeCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<bool> Handle(ToggleLikeCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.PostId, cancellationToken);
        if (post == null) throw new KeyNotFoundException("Post not found");

        post.ToggleLike(request.UserId);

        await _postRepository.SaveChangesAsync(cancellationToken);
        return true;
    }
}