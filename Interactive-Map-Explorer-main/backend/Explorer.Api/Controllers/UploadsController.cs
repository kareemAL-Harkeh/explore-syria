using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/uploads")]
[Authorize(Roles = "Admin,Influencer")]
public sealed class UploadsController(IWebHostEnvironment environment) : ControllerBase
{
    private const long MaxFileBytes = 5 * 1024 * 1024;

    [HttpPost("post-image")]
    [RequestSizeLimit(MaxFileBytes + 64 * 1024)]
    public async Task<IActionResult> UploadPostImage(IFormFile file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0) return BadRequest(new { message = "Choose an image first." });
        if (file.Length > MaxFileBytes) return BadRequest(new { message = "Image size must not exceed 5 MB." });

        await using var input = file.OpenReadStream();
        var header = new byte[12];
        var read = await input.ReadAsync(header.AsMemory(0, header.Length), cancellationToken);
        var extension = DetectImageExtension(header, read);
        if (extension is null) return BadRequest(new { message = "Only valid JPEG, PNG, and WebP images are accepted." });

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "user";
        var directory = Path.Combine(environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "uploads", "posts");
        Directory.CreateDirectory(directory);
        var fileName = $"{Guid.NewGuid():N}{extension}";
        var destination = Path.Combine(directory, fileName);

        input.Position = 0;
        await using (var output = new FileStream(destination, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true))
            await input.CopyToAsync(output, cancellationToken);

        return Ok(new { imageUrl = $"/uploads/posts/{fileName}", fileName, uploadedBy = userId });
    }

    private static string? DetectImageExtension(byte[] bytes, int length)
    {
        if (length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF) return ".jpg";
        if (length >= 8 && bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47 && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) return ".png";
        if (length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') return ".webp";
        return null;
    }
}
