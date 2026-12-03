using System.Security.Claims;
using Explorer.Domain.Social.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/posts/{postId:guid}/reports")]
[Authorize]
public sealed class PostReportsController(ExplorerDbContext db) : ControllerBase
{
    private static readonly string[] AllowedReasons =
        ["Spam", "Harassment", "FalseInformation", "InappropriateContent", "Copyright", "Other"];

    [HttpPost]
    public async Task<IActionResult> Create(Guid postId, [FromBody] CreatePostReportRequest request, CancellationToken cancellationToken)
    {
        var reporterId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(reporterId)) return Unauthorized();
        if (!AllowedReasons.Contains(request.Reason, StringComparer.Ordinal))
            return BadRequest(new { message = "Invalid report reason." });
        if (request.Details?.Length > 1000) return BadRequest(new { message = "Details must be 1000 characters or fewer." });

        var post = await db.Posts.AsNoTracking().FirstOrDefaultAsync(x => x.Id == postId, cancellationToken);
        if (post is null) return NotFound(new { message = "Post not found." });
        if (post.AuthorId == reporterId) return BadRequest(new { message = "You cannot report your own post." });
        if (await db.PostReports.AnyAsync(x => x.PostId == postId && x.ReporterId == reporterId, cancellationToken))
            return Conflict(new { message = "You have already reported this post." });

        db.PostReports.Add(new PostReport(postId, reporterId, request.Reason, request.Details));
        await db.SaveChangesAsync(cancellationToken);
        return Accepted(new { message = "تم إرسال البلاغ إلى فريق الإدارة للمراجعة." });
    }
}

public sealed record CreatePostReportRequest(string Reason, string? Details);
