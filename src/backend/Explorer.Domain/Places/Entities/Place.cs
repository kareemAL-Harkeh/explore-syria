using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Common.ValueObjects;

namespace Explorer.Domain.Places.Entities;

public class Place
{
    public string Id { get; private set; } = null!;
    public string CityId { get; private set; } = null!;
    public string Name { get; private set; } = null!;
    public string NameArabic { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public string Category { get; private set; } = null!;
    public string? ImageUrl { get; private set; }
    
    // Geographical Location (Value Object)
    public double? Latitude { get; private set; }
    public double? Longitude { get; private set; }

    public virtual City? City { get; private set; }

    private Place() { } // EF Core

    public Place(
        string id, 
        string cityId, 
        string name, 
        string nameArabic, 
        string description, 
        string category, 
        string? imageUrl = null,
        double? latitude = null,
        double? longitude = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Place Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(cityId)) throw new ArgumentException("CityId is required", nameof(cityId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Place Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Place NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Place Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(category)) throw new ArgumentException("Place Category is required", nameof(category));

        if (latitude.HasValue && (latitude < -90 || latitude > 90))
            throw new ArgumentOutOfRangeException(nameof(latitude), "Latitude must be between -90 and 90.");
        
        if (longitude.HasValue && (longitude < -180 || longitude > 180))
            throw new ArgumentOutOfRangeException(nameof(longitude), "Longitude must be between -180 and 180.");

        Id = id.ToLowerInvariant();
        CityId = cityId.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        Category = new Category(category).Value;
        ImageUrl = imageUrl;
        Latitude = latitude;
        Longitude = longitude;
    }

    public static Place Create(
        string id, 
        string cityId, 
        string name, 
        string nameArabic, 
        string description, 
        string category, 
        string? imageUrl = null,
        double? latitude = null,
        double? longitude = null)
    {
        return new Place(id, cityId, name, nameArabic, description, category, imageUrl, latitude, longitude);
    }

    public void UpdateDetails(
        string id,
        string cityId,
        string name,
        string nameArabic,
        string description,
        string category,
        string? imageUrl = null,
        double? latitude = null,
        double? longitude = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Place Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(cityId)) throw new ArgumentException("CityId is required", nameof(cityId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Place Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Place NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Place Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(category)) throw new ArgumentException("Place Category is required", nameof(category));
        if (latitude.HasValue && (latitude < -90 || latitude > 90))
            throw new ArgumentOutOfRangeException(nameof(latitude), "Latitude must be between -90 and 90.");
        if (longitude.HasValue && (longitude < -180 || longitude > 180))
            throw new ArgumentOutOfRangeException(nameof(longitude), "Longitude must be between -180 and 180.");

        Id = id.ToLowerInvariant();
        CityId = cityId.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        Category = new Category(category).Value;
        ImageUrl = imageUrl;
        Latitude = latitude;
        Longitude = longitude;
    }
}