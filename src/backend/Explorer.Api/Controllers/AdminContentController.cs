using Explorer.Domain.Content.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/admin/content")]
[Authorize(Roles = "Admin")]
public sealed class AdminContentController(ExplorerDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var items = await db.SiteContents.AsNoTracking()
            .Where(x => x.ContentType == "SeasonalRecommendation")
            .OrderBy(x => x.Season)
            .ThenBy(x => x.SortOrder)
            .ToListAsync(cancellationToken);

        return Ok(items.Select(ToDto));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SiteContentRequest request, CancellationToken cancellationToken)
    {
        var item = new SiteContent(
            request.Title, request.Description, request.Tag, request.ImageUrl,
            request.Season, request.RegionId, request.SortOrder, request.IsPublished);

        db.SiteContents.Add(item);
        await db.SaveChangesAsync(cancellationToken);
        return Created($"/api/admin/content/{item.Id}", ToDto(item));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] SiteContentRequest request, CancellationToken cancellationToken)
    {
        var item = await db.SiteContents.FirstOrDefaultAsync(
            x => x.Id == id && x.ContentType == "SeasonalRecommendation", cancellationToken);

        if (item is null) return NotFound();

        item.Update(
            request.Title, request.Description, request.Tag, request.ImageUrl,
            request.Season, request.RegionId, request.SortOrder, request.IsPublished);

        await db.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(item));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var item = await db.SiteContents.FirstOrDefaultAsync(
            x => x.Id == id && x.ContentType == "SeasonalRecommendation", cancellationToken);

        if (item is null) return NotFound();

        db.SiteContents.Remove(item);
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static object ToDto(SiteContent x) => new
    {
        x.Id, x.Title, x.Description, x.Tag, x.ImageUrl,
        x.Season, x.RegionId, x.SortOrder, x.IsPublished, x.CreatedAt, x.UpdatedAt
    };
}

public sealed record SiteContentRequest(
    string Title,
    string Description,
    string? Tag,
    string? ImageUrl,
    string Season,
    string? RegionId,
    int SortOrder,
    bool IsPublished);
