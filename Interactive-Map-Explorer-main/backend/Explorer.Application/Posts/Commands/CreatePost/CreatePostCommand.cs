using MediatR;
using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;

namespace Explorer.Application.Posts.Commands.CreatePost;

public record CreatePostCommand(string Title, string Content, string ImageUrl, string AuthorId, string AuthorName, string? RegionName) : IRequest<Guid>;

public class CreatePostCommandHandler : IRequestHandler<CreatePostCommand, Guid>
{
    private readonly IPostRepository _postRepository;

    public CreatePostCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<Guid> Handle(CreatePostCommand request, CancellationToken cancellationToken)
    {
        var post = new Post(request.Title, request.Content, request.ImageUrl, request.AuthorId, request.AuthorName, request.RegionName);

        _postRepository.Add(post);
        await _postRepository.SaveChangesAsync(cancellationToken);

        return post.Id;
    }
}