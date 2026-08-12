using MediatR;
using Explorer.Domain.Posts.Repositories;
using Explorer.Domain.Posts.Entities; // تأكد من استدعاء مخرجات الدومين للتعليق
using Microsoft.EntityFrameworkCore; 

namespace Explorer.Application.Posts.Commands.AddComment;

public record AddCommentCommand(Guid PostId, string UserId, string UserName, string Text) : IRequest<bool>;

public class AddCommentCommandHandler : IRequestHandler<AddCommentCommand, bool>
{
    private readonly IPostRepository _postRepository;

    public AddCommentCommandHandler(IPostRepository postRepository)
    {
        _postRepository = postRepository;
    }

    public async Task<bool> Handle(AddCommentCommand request, CancellationToken cancellationToken)
    {
        // 1. جلب البوست الأساسي بدون تتبع التعليقات القديمة إذا لم تكن هناك حاجة لها
        var post = await _postRepository.GetByIdAsync(request.PostId, cancellationToken);
        if (post == null) throw new KeyNotFoundException("Post not found");

        // 2. استدعاء منطق الدومين الأصلي لضمان سلامة القواعد برمجياً
        post.AddComment(request.UserId, request.UserName, request.Text);

        try
        {
            // 3. الحفظ الطبيعي
            await _postRepository.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateConcurrencyException ex)
        {
            // 4. 🛡️ الحل السحري: نمسك كل الكيانات التي سببت التضارب في الـ Tracker
            foreach (var entry in ex.Entries)
            {
                // إذا كان الخلل في التعليق، نجبر الـ EF Core على تحويل حالته إلى Added
                // لكي يدرك أن عليه إرسال استعلام INSERT وليس UPDATE
                if (entry.Entity is Comment || entry.Entity.GetType().Name.Contains("Comment"))
                {
                    entry.State = EntityState.Added;
                }
                // إذا كان الخلل من تتبع البوست نفسه، نجعله Unchanged ليتجاهله
                else if (entry.Entity is Post || entry.Entity.GetType().Name.Contains("Post"))
                {
                    entry.State = EntityState.Unchanged;
                }
            }

            // 5. إعادة المحاولة الأخيرة بقوة وبدون تضارب
            await _postRepository.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}