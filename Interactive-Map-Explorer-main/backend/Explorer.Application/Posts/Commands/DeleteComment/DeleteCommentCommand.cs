using MediatR;
using Explorer.Domain.Posts.Repositories;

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

    public DeleteCommentCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<bool> Handle(DeleteCommentCommand request, CancellationToken cancellationToken)
    {
        // جلب البوست مع تعليقاته عبر الريبو المعزول
        var post = await _postRepository.GetByIdAsync(request.PostId, cancellationToken);
        if (post == null) throw new KeyNotFoundException("المنشور غير موجود.");

        // البحث عن التعليق المستهدف للتحقق من الصلاحيات بأمان
        var comment = post.Comments.FirstOrDefault(c => c.Id == request.CommentId);
        if (comment == null) throw new KeyNotFoundException("التعليق غير موجود.");

        // 🛡️ حماية الصلاحيات: الحذف مسموح فقط لـ (صاحب التعليق، أو صاحب البوست، أو الآدمن)
        if (comment.UserId != request.CurrentUserId && 
            post.AuthorId != request.CurrentUserId && 
            request.CurrentUserRole != "Admin")
        {
            throw new UnauthorizedAccessException("ليس لديك صلاحية لحذف هذا التعليق.");
        }

        // تنفيذ الحذف عبر جذر الدومين
        post.RemoveComment(request.CommentId);

        // حفظ التغييرات في قاعدة البيانات
        await _postRepository.SaveChangesAsync(cancellationToken);
        return true;
    }
}