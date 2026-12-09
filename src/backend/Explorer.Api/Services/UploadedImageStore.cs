namespace Explorer.Api.Services;

public readonly record struct ImageSaveResult(bool Succeeded, string? Url, string? FileName, string? Error)
{
    public static ImageSaveResult Ok(string url, string fileName) => new(true, url, fileName, null);
    public static ImageSaveResult Fail(string error) => new(false, null, null, error);
}

/// <summary>
/// Validates (by magic bytes, never by file name) and stores uploaded images under wwwroot/uploads/{folder},
/// and removes them again when the record that referenced them goes away.
/// </summary>
public sealed class UploadedImageStore
{
    public const long MaxFileBytes = 5 * 1024 * 1024;

    private static readonly HashSet<string> AllowedFolders = new(StringComparer.Ordinal)
    {
        "posts", "places", "hotels", "cities", "regions", "reviews", "content"
    };

    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<UploadedImageStore> _logger;

    public UploadedImageStore(IWebHostEnvironment environment, ILogger<UploadedImageStore> logger)
    {
        _environment = environment;
        _logger = logger;
    }

    private string WebRoot => _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");

    public static bool IsAllowedFolder(string? folder) => folder is not null && AllowedFolders.Contains(folder);

    public async Task<ImageSaveResult> SaveAsync(IFormFile? file, string folder, CancellationToken cancellationToken)
    {
        if (!IsAllowedFolder(folder)) return ImageSaveResult.Fail("Unsupported upload folder.");
        if (file is null || file.Length == 0) return ImageSaveResult.Fail("Choose an image first.");
        if (file.Length > MaxFileBytes) return ImageSaveResult.Fail("Image size must not exceed 5 MB.");

        await using var input = file.OpenReadStream();
        var header = new byte[12];
        var read = await input.ReadAsync(header.AsMemory(0, header.Length), cancellationToken);
        var extension = DetectImageExtension(header, read);
        if (extension is null) return ImageSaveResult.Fail("Only valid JPEG, PNG, and WebP images are accepted.");

        var directory = Path.Combine(WebRoot, "uploads", folder);
        Directory.CreateDirectory(directory);
        var fileName = $"{Guid.NewGuid():N}{extension}";
        var destination = Path.Combine(directory, fileName);

        input.Position = 0;
        await using (var output = new FileStream(destination, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true))
            await input.CopyToAsync(output, cancellationToken);

        return ImageSaveResult.Ok($"/uploads/{folder}/{fileName}", fileName);
    }

    /// <summary>Best-effort removal of a previously uploaded file. Never throws.</summary>
    public void TryDelete(string? url)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(url)
                || !url.StartsWith("/uploads/", StringComparison.Ordinal)
                || url.Contains("..", StringComparison.Ordinal))
                return;

            var uploadsRoot = Path.GetFullPath(Path.Combine(WebRoot, "uploads")) + Path.DirectorySeparatorChar;
            var path = Path.GetFullPath(Path.Combine(WebRoot, url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar)));
            if (!path.StartsWith(uploadsRoot, StringComparison.Ordinal)) return;

            if (File.Exists(path)) File.Delete(path);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Could not delete uploaded file {Url}", url);
        }
    }

    private static string? DetectImageExtension(byte[] bytes, int length)
    {
        if (length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF) return ".jpg";
        if (length >= 8 && bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47 && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) return ".png";
        if (length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') return ".webp";
        return null;
    }
}
