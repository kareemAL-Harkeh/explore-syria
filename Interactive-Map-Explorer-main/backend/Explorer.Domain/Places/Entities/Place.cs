namespace Explorer.Domain.Places.Entities;

public sealed class Place
{
    public required string Id { get; init; }
    public required string RegionId { get; init; }
    public string? CityId { get; init; }
    public required string Name { get; init; }
    public required string NameArabic { get; init; }
    public required string Description { get; init; }
    public required string Category { get; init; }
    public string? ImageUrl { get; init; }
    public Explorer.Domain.Regions.Entities.Region? Region { get; init; }
    public Explorer.Domain.Cities.Entities.City? City { get; init; }

    public static Place Create(string id, string regionId, string? cityId, string name, string nameArabic, string description, string category, string? imageUrl = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Place Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(regionId)) throw new ArgumentException("RegionId is required", nameof(regionId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Place Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Place NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Place Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(category)) throw new ArgumentException("Place Category is required", nameof(category));

        return new Place
        {
            Id = id,
            RegionId = regionId,
            CityId = cityId,
            Name = name,
            NameArabic = nameArabic,
            Description = description,
            Category = category,
            ImageUrl = imageUrl,
        };
    }
}
