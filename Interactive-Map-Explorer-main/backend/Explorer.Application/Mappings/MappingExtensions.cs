using System.Linq;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Places.Entities;

namespace Explorer.Application.Mappings;

public static class MappingExtensions
{
    public static RegionDto ToDto(this Region region)
    {
        return new RegionDto
        {
            Id = region.Id,
            Name = region.Name,
            NameArabic = region.NameArabic,
            Description = region.Description,
            Highlights = region.Highlights,
            ImageUrl = region.ImageUrl,
            Places = region.Places is null ? Array.Empty<PlaceDto>() : region.Places.Select(p => p.ToDto()).ToArray()
        };
    }

    public static PlaceDto ToDto(this Place place)
    {
        return new PlaceDto
        {
            Id = place.Id,
            RegionId = place.RegionId,
            RegionName = place.Region?.Name,
            RegionNameArabic = place.Region?.NameArabic,
            Name = place.Name,
            NameArabic = place.NameArabic,
            Description = place.Description,
            Category = place.Category,
            ImageUrl = place.ImageUrl
        };
    }
}

public class RegionDto
{
    public required string Id { get; set; }
    public required string Name { get; set; }
    public required string NameArabic { get; set; }
    public required string Description { get; set; }
    public required string[] Highlights { get; set; }
    public string? ImageUrl { get; set; }
    public required PlaceDto[] Places { get; set; }
}

public class PlaceDto
{
    public required string Id { get; set; }
    public required string RegionId { get; set; }
    public string? RegionName { get; set; }
    public string? RegionNameArabic { get; set; }
    public required string Name { get; set; }
    public required string NameArabic { get; set; }
    public required string Description { get; set; }
    public required string Category { get; set; }
    public string? ImageUrl { get; set; }
}
