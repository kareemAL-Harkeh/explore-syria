namespace Explorer.Domain.Regions.Entities;

public sealed class Region
{
    public required string Id { get; init; }
    public required string Name { get; init; }
    public required string NameArabic { get; init; }
    public required string Description { get; init; }
    public required string[] Highlights { get; init; }
    public string? ImageUrl { get; init; }
    public ICollection<Explorer.Domain.Cities.Entities.City>? Cities { get; init; }
    public ICollection<Explorer.Domain.Places.Entities.Place>? Places { get; init; }

    public static Region Create(string id, string name, string nameArabic, string description, string[] highlights, string? imageUrl = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Region Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Region Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Region NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Region Description is required", nameof(description));
        if (highlights is null || highlights.Length == 0) throw new ArgumentException("Region Highlights are required", nameof(highlights));

        return new Region
        {
            Id = id,
            Name = name,
            NameArabic = nameArabic,
            Description = description,
            Highlights = highlights,
            ImageUrl = imageUrl,
        };
    }
}
