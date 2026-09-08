using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Regions.Entities;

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
            Cities = region.Cities?.Select(c => c.ToDto()).ToList() ?? new List<CityDto>()
        };
    }

    public static CityDto ToDto(this City city)
    {
        return new CityDto
        {
            Id = city.Id,
            RegionId = city.RegionId,
            RegionName = city.Region?.Name,
            RegionNameArabic = city.Region?.NameArabic,
            Name = city.Name,
            NameArabic = city.NameArabic,
            Description = city.Description,
            ImageUrl = city.ImageUrl,
            Places = city.Places?.Select(p => p.ToDto()).ToList() ?? new List<PlaceDto>()
        };
    }

    public static PlaceDto ToDto(this Place place)
    {
        return new PlaceDto
        {
            Id = place.Id,
            CityId = place.CityId,
            RegionId = place.City?.RegionId,
            RegionName = place.City?.Region?.Name,
            RegionNameArabic = place.City?.Region?.NameArabic,
            CityName = place.City?.Name,
            CityNameArabic = place.City?.NameArabic,
            Name = place.Name,
            NameArabic = place.NameArabic,
            Description = place.Description,
            Category = place.Category,
            ImageUrl = place.ImageUrl,
            Latitude = place.Latitude,
            Longitude = place.Longitude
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
    public List<CityDto> Cities { get; set; } = new();
}

public class CityDto
{
    public required string Id { get; set; }
    public required string RegionId { get; set; }
    public string? RegionName { get; set; }
    public string? RegionNameArabic { get; set; }
    public required string Name { get; set; }
    public required string NameArabic { get; set; }
    public required string Description { get; set; }
    public string? ImageUrl { get; set; }
    public List<PlaceDto> Places { get; set; } = new();
}

public class PlaceDto
{
    public required string Id { get; set; }
    public required string CityId { get; set; }
    public string? RegionId { get; set; }
    public string? RegionName { get; set; }
    public string? RegionNameArabic { get; set; }
    public string? CityName { get; set; }
    public string? CityNameArabic { get; set; }
    public required string Name { get; set; }
    public required string NameArabic { get; set; }
    public required string Description { get; set; }
    public required string Category { get; set; }
    public string? ImageUrl { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
}