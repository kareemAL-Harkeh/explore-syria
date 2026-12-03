using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/content")]
public sealed class ContentController(ExplorerDbContext db) : ControllerBase
{
    [HttpGet("hero-stories")]
    [AllowAnonymous]
    public async Task<IActionResult> GetHeroStories(CancellationToken cancellationToken)
    {
        var items = await db.SiteContents.AsNoTracking()
            .Where(x => x.ContentType == "HeroStory" && x.IsPublished)
            .OrderBy(x => x.SortOrder)
            .Select(x => new { x.Id, x.Title, x.Description, x.Accent, x.ImageUrl, x.SortOrder })
            .ToListAsync(cancellationToken);
        return Ok(items);
    }

    [HttpGet("seasonal-recommendations")]
    [AllowAnonymous]
    public async Task<IActionResult> GetSeasonalRecommendations([FromQuery] string season, CancellationToken cancellationToken)
    {
        if (season is not ("summer" or "winter")) return BadRequest(new { message = "Season must be summer or winter." });
        var items = await db.SiteContents.AsNoTracking()
            .Where(x => x.ContentType == "SeasonalRecommendation" && x.Season == season && x.IsPublished)
            .OrderBy(x => x.SortOrder)
            .Select(x => new { x.Id, name = x.Title, description = x.Description, tag = x.Tag, x.ImageUrl, x.RegionId, x.SortOrder })
            .ToListAsync(cancellationToken);
        return Ok(items);
    }
}
