namespace Explorer.Domain.Trips.Entities;

/// <summary>A user's private itinerary. The stops live in <see cref="TripStop"/>.</summary>
public class Trip
{
    public const int MaxDays = 30;
    public const int MaxStops = 100;
    public const int MaxTitleLength = 120;
    public const int MaxDescriptionLength = 1000;

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = null!;
    public string Title { get; private set; } = null!;
    public string? Description { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private Trip() { } // EF Core

    public Trip(string userId, string title, string? description)
    {
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("User is required.", nameof(userId));

        Id = Guid.NewGuid();
        UserId = userId;
        CreatedAt = DateTime.UtcNow;
        UpdateDetails(title, description);
    }

    public void UpdateDetails(string title, string? description)
    {
        if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("Trip title is required.", nameof(title));

        var cleanTitle = title.Trim();
        if (cleanTitle.Length > MaxTitleLength)
            throw new ArgumentException($"Trip title must not exceed {MaxTitleLength} characters.", nameof(title));

        var cleanDescription = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        if (cleanDescription is { Length: > MaxDescriptionLength })
            throw new ArgumentException($"Trip description must not exceed {MaxDescriptionLength} characters.", nameof(description));

        Title = cleanTitle;
        Description = cleanDescription;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Touch() => UpdatedAt = DateTime.UtcNow;
}

/// <summary>One place on one day of a <see cref="Trip"/>. <see cref="SortOrder"/> orders stops inside a day.</summary>
public class TripStop
{
    public const int MaxNoteLength = 500;

    public Guid Id { get; private set; }
    public Guid TripId { get; private set; }
    public string PlaceId { get; private set; } = null!;
    public int DayNumber { get; private set; }
    public int SortOrder { get; private set; }
    public string? Note { get; private set; }

    private TripStop() { } // EF Core

    public TripStop(Guid tripId, string placeId, int dayNumber, int sortOrder, string? note)
    {
        if (tripId == Guid.Empty) throw new ArgumentException("Trip is required.", nameof(tripId));
        if (string.IsNullOrWhiteSpace(placeId)) throw new ArgumentException("Place is required.", nameof(placeId));
        if (dayNumber is < 1 or > Trip.MaxDays)
            throw new ArgumentOutOfRangeException(nameof(dayNumber), $"Day must be between 1 and {Trip.MaxDays}.");
        if (sortOrder < 0) throw new ArgumentOutOfRangeException(nameof(sortOrder), "Sort order cannot be negative.");

        var cleanNote = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
        if (cleanNote is { Length: > MaxNoteLength })
            throw new ArgumentException($"A note must not exceed {MaxNoteLength} characters.", nameof(note));

        Id = Guid.NewGuid();
        TripId = tripId;
        PlaceId = placeId.Trim().ToLowerInvariant();
        DayNumber = dayNumber;
        SortOrder = sortOrder;
        Note = cleanNote;
    }
}
