using Explorer.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/uploads")]
public sealed class UploadsController(UploadedImageStore store) : ControllerBase
{
    private const long RequestLimit = UploadedImageStore.MaxFileBytes + 64 * 1024;

    /// <summary>Cover image of a story (admins and content creators).</summary>
    [HttpPost("post-image")]
    [Authorize(Roles = "Admin,Influencer")]
    [RequestSizeLimit(RequestLimit)]
    public Task<IActionResult> UploadPostImage(IFormFile file, CancellationToken cancellationToken) =>
        SaveAsync(file, "posts", cancellationToken);

    /// <summary>Photos of places, hotels, cities, regions and seasonal content (admins only).</summary>
    [HttpPost("content-image")]
    [Authorize(Roles = "Admin")]
    [RequestSizeLimit(RequestLimit)]
    public Task<IActionResult> UploadContentImage(IFormFile file, [FromQuery] string kind, CancellationToken cancellationToken)
    {
        var folder = kind.Trim().ToLowerInvariant();
        if (folder is not ("places" or "hotels" or "cities" or "regions" or "content"))
            return Task.FromResult<IActionResult>(BadRequest(new { message = "Unsupported upload kind." }));

        return SaveAsync(file, folder, cancellationToken);
    }

    /// <summary>Photos attached to a review (any signed-in user).</summary>
    [HttpPost("review-image")]
    [Authorize]
    [EnableRateLimiting("uploads")]
    [RequestSizeLimit(RequestLimit)]
    public Task<IActionResult> UploadReviewImage(IFormFile file, CancellationToken cancellationToken) =>
        SaveAsync(file, "reviews", cancellationToken);

    private async Task<IActionResult> SaveAsync(IFormFile file, string folder, CancellationToken cancellationToken)
    {
        var result = await store.SaveAsync(file, folder, cancellationToken);
        if (!result.Succeeded) return BadRequest(new { message = result.Error });

        return Ok(new { imageUrl = result.Url, fileName = result.FileName });
    }
}
