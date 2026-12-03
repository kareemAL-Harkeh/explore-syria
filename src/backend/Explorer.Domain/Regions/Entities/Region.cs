using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Common.ValueObjects;

namespace Explorer.Domain.Regions.Entities;

public class Region
{
    public string Id { get; private set; } = null!;
    public string Name { get; private set; } = null!;
    public string NameArabic { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public string[] Highlights { get; private set; } = Array.Empty<string>();
    public string? ImageUrl { get; private set; }
    public GeoLocation GeoLocation { get; private set; } = null!;

    private readonly List<City> _cities = new();
    public virtual IReadOnlyCollection<City> Cities => _cities.AsReadOnly();

    private Region() { } // EF Core

    public Region(string id, string name, string nameArabic, string description, string[] highlights, string? imageUrl = null, GeoLocation? geoLocation = null)
    {
        UpdateDetails(id, name, nameArabic, description, highlights, imageUrl, geoLocation);
    }

    public static Region Create(string id, string name, string nameArabic, string description, string[] highlights, string? imageUrl = null, GeoLocation? geoLocation = null)
    {
        return new Region(id, name, nameArabic, description, highlights, imageUrl, geoLocation);
    }

    public void UpdateDetails(string id, string name, string nameArabic, string description, string[] highlights, string? imageUrl = null, GeoLocation? geoLocation = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Region Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Region Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Region NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Region Description is required", nameof(description));
        if (highlights is null || highlights.Length == 0) throw new ArgumentException("Region Highlights are required", nameof(highlights));

        Id = id.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        Highlights = highlights;
        ImageUrl = imageUrl;
        GeoLocation = geoLocation ?? GeoLocation ?? new GeoLocation(0, 0);
    }
}