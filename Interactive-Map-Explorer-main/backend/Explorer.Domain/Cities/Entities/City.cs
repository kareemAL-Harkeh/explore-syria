namespace Explorer.Domain.Cities.Entities;

public sealed class City
{
    public required string Id { get; init; }
    public required string RegionId { get; init; }
    public required string Name { get; init; }
    public required string NameArabic { get; init; }
    public required string Description { get; init; }
    public string? ImageUrl { get; init; }

    public Explorer.Domain.Regions.Entities.Region? Region { get; init; }
    public ICollection<Explorer.Domain.Places.Entities.Place>? Places { get; init; }

    public static City Create(string id, string regionId, string name, string nameArabic, string description, string? imageUrl = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("City Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(regionId)) throw new ArgumentException("RegionId is required", nameof(regionId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("City Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("City NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("City Description is required", nameof(description));

        return new City
        {
            Id = id,
            RegionId = regionId,
            Name = name,
            NameArabic = nameArabic,
            Description = description,
            ImageUrl = imageUrl,
        };
    }
}
