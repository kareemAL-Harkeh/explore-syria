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
using Explorer.Infrastructure.Services;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PostsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly NotificationService _notifications;

    public PostsController(IMediator mediator, NotificationService notifications)
    {
        _mediator = mediator;
        _notifications = notifications;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var query = new GetPostsQuery(currentUserId, page, pageSize);
        var result = await _mediator.Send(query, cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Influencer")]
    public async Task<IActionResult> Create([FromBody] CreatePostRequest request, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var userName = User.FindFirstValue("FullName") 
                       ?? User.FindFirstValue(ClaimTypes.Name) 
                       ?? "صانع محتوى";

        var command = new CreatePostCommand(
            request.Title,
            request.Content,
            request.ImageUrl,
            userId,
            userName,
            request.RegionId,
            request.Category
        );

        var postId = await _mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetAll), new { id = postId }, new { id = postId, message = "تم نشر موضوعك بنجاح!" });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Influencer")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePostRequest request, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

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

        await _mediator.Send(command, cancellationToken);
        return Ok(new { message = "تم تحديث المنشور بنجاح." });
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,Influencer")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var command = new DeletePostCommand(id, userId, userRole);
        await _mediator.Send(command, cancellationToken);
        return Ok(new { message = "تم حذف المنشور وتصفية تعليقاته بنجاح." });
    }

    [HttpPost("{id:guid}/comments")]
    public async Task<IActionResult> AddComment(Guid id, [FromBody] AddCommentRequest request, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var userName = User.FindFirstValue("FullName") 
                       ?? User.FindFirstValue(ClaimTypes.Name) 
                       ?? "مستخدم مستكشف";

        var command = new AddCommentCommand(id, userId, userName, request.Text);
        await _mediator.Send(command, cancellationToken);
        await _notifications.NotifyPostCommentedAsync(id, userId, userName, cancellationToken);
        return Ok(new { message = "تم إضافة تعليقك بنجاح!" });
    }

    [HttpPost("{id:guid}/like")]
    public async Task<IActionResult> ToggleLike(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();
        
        var command = new ToggleLikeCommand(id, userId);
        await _mediator.Send(command, cancellationToken);

        var actorName = User.FindFirstValue("FullName") ?? User.FindFirstValue(ClaimTypes.Name) ?? "مستخدم مستكشف";
        await _notifications.NotifyPostLikedAsync(id, userId, actorName, cancellationToken);
        return Ok(new { message = "تم تحديث حالة الإعجاب بنجاح." });
    }

    [HttpDelete("{id:guid}/comments/{commentId:guid}")]
    public async Task<IActionResult> DeleteComment(Guid id, Guid commentId, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var command = new DeleteCommentCommand(id, commentId, userId, userRole);
        await _mediator.Send(command, cancellationToken);
        return Ok(new { message = "تم حذف التعليق بنجاح." });
    }
}

public record CreatePostRequest(string Title, string Content, string ImageUrl, string? RegionId, string? Category);
public record UpdatePostRequest(string Title, string Content, string ImageUrl, string? RegionId, string? Category);
public record AddCommentRequest(string Text);