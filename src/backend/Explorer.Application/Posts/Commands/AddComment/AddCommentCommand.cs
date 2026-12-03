using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Repositories;
using FluentValidation;
using MediatR;

namespace Explorer.Application.Posts.Commands.AddComment;

public record AddCommentCommand(Guid PostId, string UserId, string UserName, string Text) : IRequest<bool>;

public class AddCommentCommandValidator : AbstractValidator<AddCommentCommand>
{
    public AddCommentCommandValidator()
    {
        RuleFor(x => x.Text)
            .NotEmpty().WithMessage("نص التعليق مطلوب.")
            .MaximumLength(1000).WithMessage("التعليق يجب ألا يتجاوز 1000 حرف.");
    }
}

public class AddCommentCommandHandler : IRequestHandler<AddCommentCommand, bool>
{
    private readonly IPostRepository _postRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AddCommentCommandHandler(IPostRepository postRepository, IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(AddCommentCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.PostId, cancellationToken);
        if (post is null) throw new KeyNotFoundException("Post not found");

        post.AddComment(request.UserId, request.UserName, request.Text);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}