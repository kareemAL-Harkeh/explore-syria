// Explorer.API/Controllers/PostsController.cs
using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Explorer.Application.Posts.Queries.GetPosts;
using Explorer.Application.Posts.Commands.CreatePost;
using Explorer.Application.Posts.Commands.UpdatePost;
using Explorer.Application.Posts.Commands.DeletePost;
using Explorer.Application.Posts.Commands.AddComment;
using Explorer.Application.Posts.Commands.ToggleLike;
using Explorer.Application.Posts.Commands.DeleteComment;

namespace Explorer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // 🛡️ يتطلب تسجيل الدخول لكافة العمليات بشكل افتراضي
public class PostsController : ControllerBase
{
    private readonly IMediator _mediator;

    public PostsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // ==================== 1. جلب كافة المنشورات (مفتوح للجميع) ====================
    [HttpGet]
    [AllowAnonymous] // يسمح حتى للزوار برؤية البوستات
    public async Task<IActionResult> GetAll()
    {
        // استخراج معرف المستخدم الحالي إن وجد (لمعرفة هل وضع لايك أم لا)
        var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        var query = new GetPostsQuery(currentUserId);
        var result = await _mediator.Send(query);
        return Ok(result);
    }

    // ==================== 2. إنشاء منشور جديد (خاص بالآدمن والإنفلونسر) ====================
    [HttpPost]
    [Authorize(Roles = "Admin,Influencer")] // 👑 حماية الصلاحيات الصارمة
    public async Task<IActionResult> Create([FromBody] CreatePostRequest request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        var userName = User.FindFirst(ClaimTypes.Name)?.Value ?? User.FindFirst("FullName")?.Value ?? "صانع محتوى";

        var command = new CreatePostCommand(
            request.Title,
            request.Content,
            request.ImageUrl,
            userId,
            userName,
            request.RegionId,
            request.Category
        );

        var postId = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetAll), new { id = postId }, new { id = postId, message = "تم نشر موضوعك بنجاح يا كوتش!" });
    }

    // ==================== 3. تعديل منشور (خاص بالآدمن والإنفلونسر) ====================
    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Influencer")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePostRequest request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        var userRole = User.FindFirst(ClaimTypes.Role)!.Value;

        var command = new UpdatePostCommand(
            id,
            request.Title,
            request.Content,
            request.ImageUrl,
            request.RegionId,
            request.Category,
            userId,
            userRole
        );

        try
        {
            await _mediator.Send(command);
            return Ok(new { message = "تم تحديث المنشور بنجاح." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    // ==================== 4. حذف منشور (خاص بالآدمن والإنفلونسر) ====================
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,Influencer")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        var userRole = User.FindFirst(ClaimTypes.Role)!.Value;

        var command = new DeletePostCommand(id, userId, userRole);

        try
        {
            await _mediator.Send(command);
            return Ok(new { message = "تم حذف المنشور وتصفية تعليقاته بنجاح." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    // ==================== 5. إضافة تعليق (مفتوح لجميع المستخدمين المسجلين) ====================
    [HttpPost("{id:guid}/comments")]
    public async Task<IActionResult> AddComment(Guid id, [FromBody] AddCommentRequest request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        // جلب الاسم الكامل المخزن بالتوكن ليعرض فوراً بجانب التعليق
        var userName = User.FindFirst("FullName")?.Value ?? User.FindFirst(ClaimTypes.Name)?.Value ?? "مستخدم مستكشف";

        var command = new AddCommentCommand(id, userId, userName, request.Text);
        
        await _mediator.Send(command);
        return Ok(new { message = "تم إضافة تعليقك العسل!" });
    }

    // ==================== 6. التفاعل أو التراجع عن اللايك (مفتوح لجميع المسجلين) ====================
    [HttpPost("{id:guid}/like")]
    public async Task<IActionResult> ToggleLike(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        
        var command = new ToggleLikeCommand(id, userId);
        await _mediator.Send(command);
        
        return Ok(new { message = "تم تحديث حالة الإعجاب بنجاح." });
    }

    // أضف هذه الـ Endpoint داخل كلاس PostsController
    [HttpDelete("{id:guid}/comments/{commentId:guid}")]
    public async Task<IActionResult> DeleteComment(Guid id, Guid commentId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        var userRole = User.FindFirst(ClaimTypes.Role)!.Value;

        var command = new DeleteCommentCommand(id, commentId, userId, userRole);

        try
        {
            await _mediator.Send(command);
            return Ok(new { message = "تم حذف التعليق بنجاح." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }
}

// 🌟 RegionName صار RegionId، وأضفنا Category
public record CreatePostRequest(string Title, string Content, string ImageUrl, string? RegionId, string? Category);
public record UpdatePostRequest(string Title, string Content, string ImageUrl, string? RegionId, string? Category);
public record AddCommentRequest(string Text);
