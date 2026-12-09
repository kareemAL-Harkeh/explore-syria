using Explorer.Api.Services;
using Explorer.Application.Mappings;
using Explorer.Domain.Common;
using Explorer.Domain.Favorites.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

/// <summary>Places and hotels a signed-in user has saved.</summary>
[ApiController]
[Route("api/favorites")]
[Authorize]
public sealed class FavoritesController(ExplorerDbContext db) : ControllerBase
{
    /// <summary>Lightweight list of saved ids, used to paint the heart buttons.</summary>
    [HttpGet("ids")]
    public async Task<IActionResult> GetIds(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var rows = await db.Favorites.AsNoTracking()
            .Where(f => f.UserId == userId)
            .Select(f => new { f.TargetType, f.TargetId })
            .ToListAsync(cancellationToken);

        return Ok(new
        {
            places = rows.Where(r => r.TargetType == TargetTypes.Place).Select(r => r.TargetId).ToList(),
            hotels = rows.Where(r => r.TargetType == TargetTypes.Hotel).Select(r => r.TargetId).ToList()
        });
    }

    /// <summary>The saved places and hotels with their full details, newest first.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var favorites = await db.Favorites.AsNoTracking()
            .Where(f => f.UserId == userId)
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync(cancellationToken);

        var placeIds = favorites.Where(f => f.TargetType == TargetTypes.Place).Select(f => f.TargetId).ToList();
        var hotelIds = favorites.Where(f => f.TargetType == TargetTypes.Hotel).Select(f => f.TargetId).ToList();

        var places = await db.Places.AsNoTracking()
            .Include(p => p.City).ThenInclude(c => c!.Region)
            .Where(p => placeIds.Contains(p.Id))
            .ToListAsync(cancellationToken);

        var hotels = await db.Hotels.AsNoTracking()
            .Include(h => h.City)
            .Where(h => hotelIds.Contains(h.Id))
            .ToListAsync(cancellationToken);

        var placesById = places.ToDictionary(p => p.Id);
        var hotelsById = hotels.ToDictionary(h => h.Id);

        return Ok(new
        {
            places = placeIds.Where(placesById.ContainsKey).Select(id => placesById[id].ToDto()).ToList(),
            hotels = hotelIds.Where(hotelsById.ContainsKey).Select(id => hotelsById[id].ToDto()).ToList()
        });
    }

    [HttpPut("{type}/{id}")]
    public async Task<IActionResult> Add(string type, string id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var targetType = TargetTypes.Normalize(type);
        if (targetType is null) return BadRequest(new { message = "Unsupported target type." });

        var targetId = id.Trim().ToLowerInvariant();
        var exists = targetType == TargetTypes.Place
            ? await db.Places.AnyAsync(p => p.Id == targetId, cancellationToken)
            : await db.Hotels.AnyAsync(h => h.Id == targetId, cancellationToken);
        if (!exists) return NotFound(new { message = "The item was not found." });

        var already = await db.Favorites.AnyAsync(
            f => f.UserId == userId && f.TargetType == targetType && f.TargetId == targetId, cancellationToken);
        if (!already)
        {
            db.Favorites.Add(new Favorite(userId, targetType, targetId));
            try
            {
                await db.SaveChangesAsync(cancellationToken);
            }
            catch (DbUpdateException)
            {
                // A double click raced with itself and hit the unique index: it is saved either way.
            }
        }

        return Ok(new { isFavorite = true });
    }

    [HttpDelete("{type}/{id}")]
    public async Task<IActionResult> Remove(string type, string id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var targetType = TargetTypes.Normalize(type);
        if (targetType is null) return BadRequest(new { message = "Unsupported target type." });

        var targetId = id.Trim().ToLowerInvariant();
        await db.Favorites
            .Where(f => f.UserId == userId && f.TargetType == targetType && f.TargetId == targetId)
            .ExecuteDeleteAsync(cancellationToken);

        return Ok(new { isFavorite = false });
    }
}
