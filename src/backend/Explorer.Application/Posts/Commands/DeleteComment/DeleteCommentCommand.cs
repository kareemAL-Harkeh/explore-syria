using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Repositories;
using MediatR;

namespace Explorer.Application.Posts.Commands.DeleteComment;

public record DeleteCommentCommand(
    Guid PostId, 
    Guid CommentId, 
    string CurrentUserId, 
    string CurrentUserRole
) : IRequest<bool>;

public class DeleteCommentCommandHandler : IRequestHandler<DeleteCommentCommand, bool>
{
    private readonly IPostRepository _postRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCommentCommandHandler(IPostRepository postRepository, IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteCommentCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.PostId, cancellationToken);
        if (post is null) throw new KeyNotFoundException("المنشور غير موجود.");

        var comment = post.Comments.FirstOrDefault(c => c.Id == request.CommentId);
        if (comment is null) throw new KeyNotFoundException("التعليق غير موجود.");

        // إذا كان المستخدم Admin يتم الحذف مباشرة، أما إذا كان مستخدماً عادي فيتم الحذف عبر ميثود الدومين التي تتحقق من ملكية التعليق أو البوست
        if (request.CurrentUserRole == "Admin")
        {
            // تمرير صاحب التعليق نفسه ليتخطى الدومين شرط التحقق لصالح الآدمن
            post.RemoveComment(request.CommentId, comment.UserId);
        }
        else
        {
            // الدومين سيتأكد إن كان المستخدم هو صاحب التعليق أو صاحب البوست
            post.RemoveComment(request.CommentId, request.CurrentUserId);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}