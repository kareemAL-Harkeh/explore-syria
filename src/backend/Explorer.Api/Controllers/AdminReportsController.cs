using System.Security.Claims;
using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/admin/reports")]
[Authorize(Roles = "Admin")]
public sealed class AdminReportsController(ExplorerDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string status = "Pending", CancellationToken cancellationToken = default)
    {
        var query = from report in db.PostReports.AsNoTracking()
                    join post in db.Posts.AsNoTracking() on report.PostId equals post.Id
                    join user in db.Users.AsNoTracking() on report.ReporterId equals user.Id
                    select new { report, post, user };
        if (!string.Equals(status, "All", StringComparison.OrdinalIgnoreCase))
            query = query.Where(x => x.report.Status == status);
        var items = await query.OrderByDescending(x => x.report.CreatedAt).Take(300)
            .Select(x => new
            {
                x.report.Id, x.report.PostId, postTitle = x.post.Title, postAuthor = x.post.AuthorName,
                reporterName = x.user.FullName, x.report.Reason, x.report.Details, x.report.Status,
                x.report.CreatedAt, x.report.ReviewedAt
            }).ToListAsync(cancellationToken);
        return Ok(items);
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Review(Guid id, [FromBody] ReviewPostReportRequest request, CancellationToken cancellationToken)
    {
        var report = await db.PostReports.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (report is null) return NotFound();
        var reviewerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(reviewerId)) return Unauthorized();
        try { report.Review(request.Status, reviewerId); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }
}

public sealed record ReviewPostReportRequest(string Status);
