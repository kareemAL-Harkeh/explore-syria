using Explorer.Domain.CarRentals.Entities;
using Explorer.Domain.Hotels.Entities;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Common.ValueObjects;

namespace Explorer.Domain.Cities.Entities;

public class City
{
    public string Id { get; private set; } = null!;
    public string RegionId { get; private set; } = null!;
    public string Name { get; private set; } = null!;
    public string NameArabic { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public string? ImageUrl { get; private set; }
    public GeoLocation GeoLocation { get; private set; } = null!;

    public virtual Region? Region { get; private set; }

    private readonly List<Place> _places = new();
    public virtual IReadOnlyCollection<Place> Places => _places.AsReadOnly();

    private readonly List<Hotel> _hotels = new();
    public virtual IReadOnlyCollection<Hotel> Hotels => _hotels.AsReadOnly();

    private readonly List<CarRental> _carRentals = new();
    public virtual IReadOnlyCollection<CarRental> CarRentals => _carRentals.AsReadOnly();

    private City() { } // EF Core

    public City(string id, string regionId, string name, string nameArabic, string description, string? imageUrl = null, GeoLocation? geoLocation = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("City Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(regionId)) throw new ArgumentException("RegionId is required", nameof(regionId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("City Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("City NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("City Description is required", nameof(description));

        Id = id.ToLowerInvariant();
        RegionId = regionId.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        ImageUrl = imageUrl;
        GeoLocation = geoLocation ?? new GeoLocation(0, 0);
    }

    public static City Create(string id, string regionId, string name, string nameArabic, string description, string? imageUrl = null, GeoLocation? geoLocation = null)
    {
        return new City(id, regionId, name, nameArabic, description, imageUrl, geoLocation);
    }

    public void UpdateDetails(string id, string regionId, string name, string nameArabic, string description, string? imageUrl = null, GeoLocation? geoLocation = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("City Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(regionId)) throw new ArgumentException("RegionId is required", nameof(regionId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("City Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("City NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("City Description is required", nameof(description));

        Id = id.ToLowerInvariant();
        RegionId = regionId.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        ImageUrl = imageUrl;
        GeoLocation = geoLocation ?? GeoLocation ?? new GeoLocation(0, 0);
    }
}