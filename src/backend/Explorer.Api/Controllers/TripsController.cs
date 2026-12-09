using Explorer.Api.Services;
using Explorer.Application.Mappings;
using Explorer.Domain.Trips.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

/// <summary>A signed-in user's private trip itineraries: places grouped by day.</summary>
[ApiController]
[Route("api/trips")]
[Authorize]
public sealed class TripsController(ExplorerDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var trips = await db.Trips.AsNoTracking()
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.UpdatedAt)
            .Take(100)
            .ToListAsync(cancellationToken);

        var tripIds = trips.Select(t => t.Id).ToList();
        var stops = await db.TripStops.AsNoTracking()
            .Where(s => tripIds.Contains(s.TripId))
            .Select(s => new { s.TripId, s.DayNumber })
            .ToListAsync(cancellationToken);

        return Ok(trips.Select(t =>
        {
            var tripStops = stops.Where(s => s.TripId == t.Id).ToList();
            return new
            {
                t.Id,
                t.Title,
                t.Description,
                t.CreatedAt,
                t.UpdatedAt,
                stopCount = tripStops.Count,
                dayCount = tripStops.Count == 0 ? 1 : tripStops.Max(s => s.DayNumber)
            };
        }));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveTripRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var invalid = ValidateDetails(request);
        if (invalid is not null) return BadRequest(new { message = invalid });

        var count = await db.Trips.CountAsync(t => t.UserId == userId, cancellationToken);
        if (count >= 50) return BadRequest(new { message = "You can keep at most 50 trips." });

        var trip = new Trip(userId, request.Title, request.Description);
        db.Trips.Add(trip);
        await db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = trip.Id }, await BuildDetailAsync(trip, cancellationToken));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var trip = await db.Trips.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId, cancellationToken);
        if (trip is null) return NotFound();

        return Ok(await BuildDetailAsync(trip, cancellationToken));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveTripRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var invalid = ValidateDetails(request);
        if (invalid is not null) return BadRequest(new { message = invalid });

        var trip = await db.Trips.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId, cancellationToken);
        if (trip is null) return NotFound();

        trip.UpdateDetails(request.Title, request.Description);
        await db.SaveChangesAsync(cancellationToken);

        return Ok(await BuildDetailAsync(trip, cancellationToken));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var deleted = await db.Trips.Where(t => t.Id == id && t.UserId == userId).ExecuteDeleteAsync(cancellationToken);
        return deleted == 0 ? NotFound() : NoContent();
    }

    /// <summary>Replaces the whole itinerary. The order of the list is the order inside each day.</summary>
    [HttpPut("{id:guid}/stops")]
    public async Task<IActionResult> ReplaceStops(Guid id, [FromBody] ReplaceTripStopsRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var trip = await db.Trips.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId, cancellationToken);
        if (trip is null) return NotFound();

        var requested = request.Stops ?? new List<TripStopRequest>();
        if (requested.Count > Trip.MaxStops)
            return BadRequest(new { message = $"A trip can have at most {Trip.MaxStops} stops." });
        if (requested.Any(s => s.DayNumber is < 1 or > Trip.MaxDays))
            return BadRequest(new { message = $"Days must be between 1 and {Trip.MaxDays}." });
        if (requested.Any(s => s.Note is { Length: > TripStop.MaxNoteLength }))
            return BadRequest(new { message = $"A note must not exceed {TripStop.MaxNoteLength} characters." });
        if (requested.Any(s => string.IsNullOrWhiteSpace(s.PlaceId)))
            return BadRequest(new { message = "Every stop needs a place." });

        var placeIds = requested.Select(s => s.PlaceId.Trim().ToLowerInvariant()).Distinct().ToList();
        var knownIds = await db.Places.Where(p => placeIds.Contains(p.Id)).Select(p => p.Id).ToListAsync(cancellationToken);
        if (placeIds.Any(p => !knownIds.Contains(p)))
            return BadRequest(new { message = "One of the places no longer exists." });

        var newStops = new List<TripStop>();
        foreach (var dayGroup in requested.GroupBy(s => s.DayNumber).OrderBy(g => g.Key))
        {
            var order = 0;
            foreach (var stop in dayGroup)
                newStops.Add(new TripStop(trip.Id, stop.PlaceId, dayGroup.Key, order++, stop.Note));
        }

        // Delete + insert must succeed or fail together, otherwise a failed save would wipe the itinerary.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.TripStops.Where(s => s.TripId == trip.Id).ExecuteDeleteAsync(cancellationToken);
        db.TripStops.AddRange(newStops);
        trip.Touch();
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return Ok(await BuildDetailAsync(trip, cancellationToken));
    }

    /// <summary>Appends one place to a day (the last day when none is given).</summary>
    [HttpPost("{id:guid}/stops")]
    public async Task<IActionResult> AddStop(Guid id, [FromBody] AddTripStopRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var trip = await db.Trips.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId, cancellationToken);
        if (trip is null) return NotFound();

        if (string.IsNullOrWhiteSpace(request.PlaceId)) return BadRequest(new { message = "Every stop needs a place." });
        var placeId = request.PlaceId.Trim().ToLowerInvariant();
        if (!await db.Places.AnyAsync(p => p.Id == placeId, cancellationToken))
            return NotFound(new { message = "The place was not found." });

        var existing = await db.TripStops.AsNoTracking().Where(s => s.TripId == trip.Id)
            .Select(s => new { s.DayNumber, s.PlaceId })
            .ToListAsync(cancellationToken);
        if (existing.Count >= Trip.MaxStops)
            return BadRequest(new { message = $"A trip can have at most {Trip.MaxStops} stops." });

        var day = request.DayNumber ?? (existing.Count == 0 ? 1 : existing.Max(s => s.DayNumber));
        if (day is < 1 or > Trip.MaxDays)
            return BadRequest(new { message = $"Days must be between 1 and {Trip.MaxDays}." });
        if (request.Note is { Length: > TripStop.MaxNoteLength })
            return BadRequest(new { message = $"A note must not exceed {TripStop.MaxNoteLength} characters." });
        if (existing.Any(s => s.DayNumber == day && s.PlaceId == placeId))
            return Conflict(new { message = "This place is already on that day." });

        var nextOrder = await db.TripStops.Where(s => s.TripId == trip.Id && s.DayNumber == day)
            .Select(s => (int?)s.SortOrder).MaxAsync(cancellationToken) ?? -1;

        db.TripStops.Add(new TripStop(trip.Id, placeId, day, nextOrder + 1, request.Note));
        trip.Touch();
        await db.SaveChangesAsync(cancellationToken);

        return Ok(await BuildDetailAsync(trip, cancellationToken));
    }

    private async Task<object> BuildDetailAsync(Trip trip, CancellationToken cancellationToken)
    {
        var stops = await db.TripStops.AsNoTracking()
            .Where(s => s.TripId == trip.Id)
            .OrderBy(s => s.DayNumber).ThenBy(s => s.SortOrder)
            .ToListAsync(cancellationToken);

        var placeIds = stops.Select(s => s.PlaceId).Distinct().ToList();
        var places = await db.Places.AsNoTracking()
            .Include(p => p.City).ThenInclude(c => c!.Region)
            .Where(p => placeIds.Contains(p.Id))
            .ToListAsync(cancellationToken);
        var placesById = places.ToDictionary(p => p.Id);

        return new
        {
            trip.Id,
            trip.Title,
            trip.Description,
            trip.CreatedAt,
            trip.UpdatedAt,
            dayCount = stops.Count == 0 ? 1 : stops.Max(s => s.DayNumber),
            stops = stops
                .Where(s => placesById.ContainsKey(s.PlaceId))
                .Select(s => new
                {
                    s.Id,
                    s.DayNumber,
                    s.SortOrder,
                    s.Note,
                    place = placesById[s.PlaceId].ToDto()
                })
                .ToList()
        };
    }

    private static string? ValidateDetails(SaveTripRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title)) return "Trip title is required.";
        if (request.Title.Trim().Length > Trip.MaxTitleLength) return $"Trip title must not exceed {Trip.MaxTitleLength} characters.";
        if (request.Description is { Length: > Trip.MaxDescriptionLength }) return $"Trip description must not exceed {Trip.MaxDescriptionLength} characters.";
        return null;
    }
}

public sealed record SaveTripRequest(string Title, string? Description);
public sealed record TripStopRequest(string PlaceId, int DayNumber, string? Note);
public sealed record ReplaceTripStopsRequest(List<TripStopRequest>? Stops);
public sealed record AddTripStopRequest(string PlaceId, int? DayNumber, string? Note);
