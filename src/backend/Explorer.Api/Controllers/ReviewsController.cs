using Explorer.Api.Services;
using Explorer.Domain.Common;
using Explorer.Domain.Reviews.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

/// <summary>Star ratings, comments and photos for places and hotels.</summary>
[ApiController]
[Route("api/reviews")]
public sealed class ReviewsController(ExplorerDbContext db, UploadedImageStore imageStore) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetForTarget(
        CancellationToken cancellationToken,
        [FromQuery] string targetType,
        [FromQuery] string targetId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var type = TargetTypes.Normalize(targetType);
        if (type is null || string.IsNullOrWhiteSpace(targetId))
            return BadRequest(new { message = "Unsupported target type." });

        var id = targetId.Trim().ToLowerInvariant();
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var query = db.Reviews.AsNoTracking().Where(r => r.TargetType == type && r.TargetId == id);

        var totalCount = await query.CountAsync(cancellationToken);
        var ratingCounts = await query
            .GroupBy(r => r.Rating)
            .Select(g => new { Rating = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var distribution = Enumerable.Range(1, 5)
            .Select(star => ratingCounts.Where(c => c.Rating == star).Select(c => c.Count).FirstOrDefault())
            .ToArray();
        var average = totalCount == 0
            ? 0d
            : Math.Round(ratingCounts.Sum(c => c.Rating * c.Count) / (double)totalCount, 1);

        var reviews = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        object? myReview = null;
        var currentUserId = User.GetUserId();
        if (!string.IsNullOrEmpty(currentUserId))
        {
            var mine = await db.Reviews.AsNoTracking()
                .FirstOrDefaultAsync(r => r.TargetType == type && r.TargetId == id && r.UserId == currentUserId, cancellationToken);
            if (mine is not null) myReview = ToDto(mine);
        }

        return Ok(new
        {
            targetType = type,
            targetId = id,
            summary = new { average, count = totalCount, distribution },
            items = reviews.Select(ToDto).ToList(),
            pageNumber = page,
            pageSize,
            totalCount,
            totalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
            myReview
        });
    }

    /// <summary>Creates the caller's review of an item, or replaces it when one already exists.</summary>
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Save([FromBody] SaveReviewRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var type = TargetTypes.Normalize(request.TargetType);
        if (type is null || string.IsNullOrWhiteSpace(request.TargetId))
            return BadRequest(new { message = "Unsupported target type." });

        if (request.Rating is < 1 or > 5)
            return BadRequest(new { message = "Rating must be between 1 and 5." });

        if (request.Comment is { Length: > Review.MaxCommentLength })
            return BadRequest(new { message = $"The review text must not exceed {Review.MaxCommentLength} characters." });

        var images = (request.ImageUrls ?? Array.Empty<string>()).Where(u => !string.IsNullOrWhiteSpace(u)).Select(u => u.Trim()).Distinct().ToArray();
        if (images.Length > Review.MaxImages)
            return BadRequest(new { message = $"A review can include at most {Review.MaxImages} photos." });
        if (images.Any(u => !u.StartsWith(Review.ImageUrlPrefix, StringComparison.Ordinal) || u.Contains("..", StringComparison.Ordinal)))
            return BadRequest(new { message = "Review photos must be uploaded through the site." });

        var targetId = request.TargetId.Trim().ToLowerInvariant();
        var exists = type == TargetTypes.Place
            ? await db.Places.AnyAsync(p => p.Id == targetId, cancellationToken)
            : await db.Hotels.AnyAsync(h => h.Id == targetId, cancellationToken);
        if (!exists) return NotFound(new { message = "The item was not found." });

        var review = await db.Reviews.FirstOrDefaultAsync(
            r => r.UserId == userId && r.TargetType == type && r.TargetId == targetId, cancellationToken);

        string[] removedImages = Array.Empty<string>();
        if (review is null)
        {
            review = new Review(userId, User.GetDisplayName(), type, targetId, request.Rating, request.Comment, images);
            db.Reviews.Add(review);
        }
        else
        {
            removedImages = review.ImageUrls.Except(images).ToArray();
            review.Update(request.Rating, request.Comment, images);
        }

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "You have already reviewed this item. Reload the page and try again." });
        }

        foreach (var url in removedImages) imageStore.TryDelete(url);
        return Ok(ToDto(review));
    }

    [HttpDelete("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var review = await db.Reviews.FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
        if (review is null) return NotFound();

        if (review.UserId != userId && !User.IsInRole("Admin")) return Forbid();

        var images = review.ImageUrls;
        db.Reviews.Remove(review);
        await db.SaveChangesAsync(cancellationToken);

        foreach (var url in images) imageStore.TryDelete(url);
        return NoContent();
    }

    private static object ToDto(Review r) => new
    {
        r.Id,
        r.UserId,
        r.UserName,
        r.Rating,
        r.Comment,
        r.ImageUrls,
        r.CreatedAt,
        r.UpdatedAt
    };
}

public sealed record SaveReviewRequest(string TargetType, string TargetId, int Rating, string? Comment, string[]? ImageUrls);
