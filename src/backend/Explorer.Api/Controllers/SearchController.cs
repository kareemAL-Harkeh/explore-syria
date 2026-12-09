using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

/// <summary>Site-wide search over places, cities, governorates, hotels and stories, with pagination.</summary>
[ApiController]
[Route("api/search")]
public sealed class SearchController(ExplorerDbContext db) : ControllerBase
{
    private const int MinTermLength = 2;
    private const int MaxTermLength = 100;
    private const int MaxPage = 50;

    private static readonly string[] AllTypes = { "places", "cities", "regions", "hotels", "posts" };

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Search(
        CancellationToken cancellationToken,
        [FromQuery] string? q = null,
        [FromQuery] string type = "all",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12)
    {
        var term = (q ?? string.Empty).Trim();
        if (term.Length > MaxTermLength) term = term[..MaxTermLength];

        type = (type ?? "all").Trim().ToLowerInvariant();
        if (type != "all" && !AllTypes.Contains(type))
            return BadRequest(new { message = "Unsupported search type." });

        page = Math.Clamp(page, 1, MaxPage);
        pageSize = Math.Clamp(pageSize, 1, 50);

        if (term.Length < MinTermLength)
            return Ok(NoResults(term, type, page, pageSize));

        var escaped = EscapeLike(term);
        var criteria = new Criteria(escaped, $"{escaped}%", $"%{escaped}%");

        var counts = new Dictionary<string, int>
        {
            ["places"] = await CountPlacesAsync(criteria, cancellationToken),
            ["cities"] = await CountCitiesAsync(criteria, cancellationToken),
            ["regions"] = await CountRegionsAsync(criteria, cancellationToken),
            ["hotels"] = await CountHotelsAsync(criteria, cancellationToken),
            ["posts"] = await CountPostsAsync(criteria, cancellationToken)
        };
        var total = counts.Values.Sum();

        List<SearchHit> hits;
        int totalCount;
        if (type == "all")
        {
            // Take the best (page * pageSize) hits of every type, then merge by relevance.
            var take = page * pageSize;
            var merged = new List<SearchHit>();
            merged.AddRange(await FindPlacesAsync(criteria, 0, take, cancellationToken));
            merged.AddRange(await FindCitiesAsync(criteria, 0, take, cancellationToken));
            merged.AddRange(await FindRegionsAsync(criteria, 0, take, cancellationToken));
            merged.AddRange(await FindHotelsAsync(criteria, 0, take, cancellationToken));
            merged.AddRange(await FindPostsAsync(criteria, 0, take, cancellationToken));

            hits = merged
                .OrderBy(h => h.Rank)
                .ThenBy(h => TypeOrder(h.Type))
                .ThenBy(h => h.Title, StringComparer.OrdinalIgnoreCase)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();
            totalCount = total;
        }
        else
        {
            var skip = (page - 1) * pageSize;
            hits = type switch
            {
                "places" => await FindPlacesAsync(criteria, skip, pageSize, cancellationToken),
                "cities" => await FindCitiesAsync(criteria, skip, pageSize, cancellationToken),
                "regions" => await FindRegionsAsync(criteria, skip, pageSize, cancellationToken),
                "hotels" => await FindHotelsAsync(criteria, skip, pageSize, cancellationToken),
                _ => await FindPostsAsync(criteria, skip, pageSize, cancellationToken)
            };
            totalCount = counts[type];
        }

        return Ok(new
        {
            query = term,
            type,
            counts = new
            {
                places = counts["places"],
                cities = counts["cities"],
                regions = counts["regions"],
                hotels = counts["hotels"],
                posts = counts["posts"],
                total
            },
            items = hits.Select(h => new
            {
                h.Type,
                h.Id,
                h.Title,
                h.TitleArabic,
                h.Subtitle,
                h.SubtitleArabic,
                h.Snippet,
                h.ImageUrl,
                h.Url
            }).ToList(),
            pageNumber = page,
            pageSize,
            totalCount,
            totalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
        });
    }

    // ---- places ---------------------------------------------------------------------------

    private IQueryable<Explorer.Domain.Places.Entities.Place> PlaceMatches(Criteria c) =>
        db.Places.AsNoTracking().Where(p =>
            EF.Functions.ILike(p.Name, c.Contains) ||
            EF.Functions.ILike(p.NameArabic, c.Contains) ||
            EF.Functions.ILike(p.Description, c.Contains));

    private Task<int> CountPlacesAsync(Criteria c, CancellationToken ct) => PlaceMatches(c).CountAsync(ct);

    private async Task<List<SearchHit>> FindPlacesAsync(Criteria c, int skip, int take, CancellationToken ct)
    {
        var rows = await PlaceMatches(c)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.NameArabic,
                p.ImageUrl,
                CityName = p.City!.Name,
                CityNameArabic = p.City.NameArabic,
                Rank = EF.Functions.ILike(p.Name, c.Exact) || EF.Functions.ILike(p.NameArabic, c.Exact) ? 0
                     : EF.Functions.ILike(p.Name, c.Prefix) || EF.Functions.ILike(p.NameArabic, c.Prefix) ? 1
                     : EF.Functions.ILike(p.Name, c.Contains) || EF.Functions.ILike(p.NameArabic, c.Contains) ? 2 : 3
            })
            .OrderBy(x => x.Rank).ThenBy(x => x.Name).ThenBy(x => x.Id)
            .Skip(skip).Take(take)
            .ToListAsync(ct);

        return rows.Select(x => new SearchHit("place", x.Id, x.Name, x.NameArabic, x.CityName, x.CityNameArabic, null,
            x.ImageUrl, $"/places/{Uri.EscapeDataString(x.Id)}", x.Rank)).ToList();
    }

    // ---- cities ---------------------------------------------------------------------------

    private IQueryable<Explorer.Domain.Cities.Entities.City> CityMatches(Criteria c) =>
        db.Cities.AsNoTracking().Where(x =>
            EF.Functions.ILike(x.Name, c.Contains) ||
            EF.Functions.ILike(x.NameArabic, c.Contains) ||
            EF.Functions.ILike(x.Description, c.Contains));

    private Task<int> CountCitiesAsync(Criteria c, CancellationToken ct) => CityMatches(c).CountAsync(ct);

    private async Task<List<SearchHit>> FindCitiesAsync(Criteria c, int skip, int take, CancellationToken ct)
    {
        var rows = await CityMatches(c)
            .Select(x => new
            {
                x.Id,
                x.Name,
                x.NameArabic,
                x.ImageUrl,
                RegionName = x.Region!.Name,
                RegionNameArabic = x.Region.NameArabic,
                Rank = EF.Functions.ILike(x.Name, c.Exact) || EF.Functions.ILike(x.NameArabic, c.Exact) ? 0
                     : EF.Functions.ILike(x.Name, c.Prefix) || EF.Functions.ILike(x.NameArabic, c.Prefix) ? 1
                     : EF.Functions.ILike(x.Name, c.Contains) || EF.Functions.ILike(x.NameArabic, c.Contains) ? 2 : 3
            })
            .OrderBy(x => x.Rank).ThenBy(x => x.Name).ThenBy(x => x.Id)
            .Skip(skip).Take(take)
            .ToListAsync(ct);

        return rows.Select(x => new SearchHit("city", x.Id, x.Name, x.NameArabic, x.RegionName, x.RegionNameArabic, null,
            x.ImageUrl, $"/cities/{Uri.EscapeDataString(x.Id)}", x.Rank)).ToList();
    }

    // ---- regions --------------------------------------------------------------------------

    private IQueryable<Explorer.Domain.Regions.Entities.Region> RegionMatches(Criteria c) =>
        db.Regions.AsNoTracking().Where(x =>
            EF.Functions.ILike(x.Name, c.Contains) ||
            EF.Functions.ILike(x.NameArabic, c.Contains) ||
            EF.Functions.ILike(x.Description, c.Contains));

    private Task<int> CountRegionsAsync(Criteria c, CancellationToken ct) => RegionMatches(c).CountAsync(ct);

    private async Task<List<SearchHit>> FindRegionsAsync(Criteria c, int skip, int take, CancellationToken ct)
    {
        var rows = await RegionMatches(c)
            .Select(x => new
            {
                x.Id,
                x.Name,
                x.NameArabic,
                x.ImageUrl,
                Rank = EF.Functions.ILike(x.Name, c.Exact) || EF.Functions.ILike(x.NameArabic, c.Exact) ? 0
                     : EF.Functions.ILike(x.Name, c.Prefix) || EF.Functions.ILike(x.NameArabic, c.Prefix) ? 1
                     : EF.Functions.ILike(x.Name, c.Contains) || EF.Functions.ILike(x.NameArabic, c.Contains) ? 2 : 3
            })
            .OrderBy(x => x.Rank).ThenBy(x => x.Name).ThenBy(x => x.Id)
            .Skip(skip).Take(take)
            .ToListAsync(ct);

        return rows.Select(x => new SearchHit("region", x.Id, x.Name, x.NameArabic, null, null, null,
            x.ImageUrl, $"/regions/{Uri.EscapeDataString(x.Id)}", x.Rank)).ToList();
    }

    // ---- hotels ---------------------------------------------------------------------------

    private IQueryable<Explorer.Domain.Hotels.Entities.Hotel> HotelMatches(Criteria c) =>
        db.Hotels.AsNoTracking().Where(h =>
            EF.Functions.ILike(h.Name, c.Contains) ||
            EF.Functions.ILike(h.NameArabic, c.Contains) ||
            EF.Functions.ILike(h.Description, c.Contains));

    private Task<int> CountHotelsAsync(Criteria c, CancellationToken ct) => HotelMatches(c).CountAsync(ct);

    private async Task<List<SearchHit>> FindHotelsAsync(Criteria c, int skip, int take, CancellationToken ct)
    {
        var rows = await HotelMatches(c)
            .Select(h => new
            {
                h.Id,
                h.CityId,
                h.Name,
                h.NameArabic,
                h.ImageUrl,
                CityName = h.City!.Name,
                CityNameArabic = h.City.NameArabic,
                Rank = EF.Functions.ILike(h.Name, c.Exact) || EF.Functions.ILike(h.NameArabic, c.Exact) ? 0
                     : EF.Functions.ILike(h.Name, c.Prefix) || EF.Functions.ILike(h.NameArabic, c.Prefix) ? 1
                     : EF.Functions.ILike(h.Name, c.Contains) || EF.Functions.ILike(h.NameArabic, c.Contains) ? 2 : 3
            })
            .OrderBy(x => x.Rank).ThenBy(x => x.Name).ThenBy(x => x.Id)
            .Skip(skip).Take(take)
            .ToListAsync(ct);

        return rows.Select(x => new SearchHit("hotel", x.Id, x.Name, x.NameArabic, x.CityName, x.CityNameArabic, null,
            x.ImageUrl, $"/cities/{Uri.EscapeDataString(x.CityId)}#hotel-{Uri.EscapeDataString(x.Id)}", x.Rank)).ToList();
    }

    // ---- stories --------------------------------------------------------------------------

    private IQueryable<Explorer.Domain.Posts.Entities.Post> PostMatches(Criteria c) =>
        db.Posts.AsNoTracking().Where(p =>
            EF.Functions.ILike(p.Title, c.Contains) ||
            EF.Functions.ILike(p.Content, c.Contains));

    private Task<int> CountPostsAsync(Criteria c, CancellationToken ct) => PostMatches(c).CountAsync(ct);

    private async Task<List<SearchHit>> FindPostsAsync(Criteria c, int skip, int take, CancellationToken ct)
    {
        var rows = await PostMatches(c)
            .Select(p => new
            {
                p.Id,
                p.Title,
                p.Content,
                p.ImageUrl,
                p.AuthorName,
                p.CreatedAt,
                Rank = EF.Functions.ILike(p.Title, c.Exact) ? 0
                     : EF.Functions.ILike(p.Title, c.Prefix) ? 1
                     : EF.Functions.ILike(p.Title, c.Contains) ? 2 : 3
            })
            .OrderBy(x => x.Rank).ThenByDescending(x => x.CreatedAt).ThenBy(x => x.Id)
            .Skip(skip).Take(take)
            .ToListAsync(ct);

        return rows.Select(x => new SearchHit("post", x.Id.ToString(), x.Title, x.Title, x.AuthorName, x.AuthorName,
            Snippet(x.Content), x.ImageUrl, $"/posts?post={x.Id}", x.Rank)).ToList();
    }

    // ---- helpers --------------------------------------------------------------------------

    private static object NoResults(string term, string type, int page, int pageSize) => new
    {
        query = term,
        type,
        counts = new { places = 0, cities = 0, regions = 0, hotels = 0, posts = 0, total = 0 },
        items = Array.Empty<object>(),
        pageNumber = page,
        pageSize,
        totalCount = 0,
        totalPages = 0
    };

    private static int TypeOrder(string type) => type switch
    {
        "place" => 0,
        "city" => 1,
        "region" => 2,
        "hotel" => 3,
        _ => 4
    };

    private static string Snippet(string content)
    {
        var flat = string.Join(' ', content.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return flat.Length <= 160 ? flat : flat[..160].TrimEnd() + "…";
    }

    /// <summary>Escapes LIKE wildcards so the visitor's text is always matched literally.</summary>
    private static string EscapeLike(string value) =>
        value.Replace("\\", "\\\\", StringComparison.Ordinal)
             .Replace("%", "\\%", StringComparison.Ordinal)
             .Replace("_", "\\_", StringComparison.Ordinal);

    private sealed record Criteria(string Exact, string Prefix, string Contains);

    private sealed record SearchHit(
        string Type,
        string Id,
        string Title,
        string TitleArabic,
        string? Subtitle,
        string? SubtitleArabic,
        string? Snippet,
        string? ImageUrl,
        string Url,
        int Rank);
}
