using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Common.ValueObjects;

namespace Explorer.Domain.Hotels.Entities;

public class Hotel
{
    public string Id { get; private set; } = null!;
    public string CityId { get; private set; } = null!;
    public string Name { get; private set; } = null!;
    public string NameArabic { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public int StarRating { get; private set; }
    public string Address { get; private set; } = null!;
    public string PhoneNumber { get; private set; } = null!;
    public decimal PricePerNight { get; private set; }
    public GeoLocation GeoLocation { get; private set; } = null!;
    public string? ImageUrl { get; private set; }

    public virtual City? City { get; private set; }

    private Hotel() { } // EF Core

    public Hotel(
        string id,
        string cityId,
        string name,
        string nameArabic,
        string description,
        int starRating,
        string address,
        string phoneNumber,
        decimal pricePerNight,
        GeoLocation geoLocation,
        string? imageUrl = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Hotel Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(cityId)) throw new ArgumentException("CityId is required", nameof(cityId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Hotel Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Hotel NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Hotel Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(address)) throw new ArgumentException("Hotel Address is required", nameof(address));
        if (string.IsNullOrWhiteSpace(phoneNumber)) throw new ArgumentException("Hotel PhoneNumber is required", nameof(phoneNumber));
        if (starRating is < 1 or > 5) throw new ArgumentOutOfRangeException(nameof(starRating), "StarRating must be between 1 and 5.");
        if (pricePerNight < 0) throw new ArgumentOutOfRangeException(nameof(pricePerNight), "PricePerNight cannot be negative.");
        ArgumentNullException.ThrowIfNull(geoLocation);

        Id = id.ToLowerInvariant();
        CityId = cityId.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        StarRating = starRating;
        Address = address;
        PhoneNumber = phoneNumber;
        PricePerNight = pricePerNight;
        GeoLocation = geoLocation;
        ImageUrl = string.IsNullOrWhiteSpace(imageUrl) ? null : imageUrl.Trim();
    }

    public static Hotel Create(
        string id,
        string cityId,
        string name,
        string nameArabic,
        string description,
        int starRating,
        string address,
        string phoneNumber,
        decimal pricePerNight,
        GeoLocation geoLocation,
        string? imageUrl = null)
    {
        return new Hotel(id, cityId, name, nameArabic, description, starRating, address, phoneNumber, pricePerNight, geoLocation, imageUrl);
    }

    public void UpdateDetails(
        string id,
        string cityId,
        string name,
        string nameArabic,
        string description,
        int starRating,
        string address,
        string phoneNumber,
        decimal pricePerNight,
        GeoLocation geoLocation,
        string? imageUrl = null)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("Hotel Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(cityId)) throw new ArgumentException("CityId is required", nameof(cityId));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Hotel Name is required", nameof(name));
        if (string.IsNullOrWhiteSpace(nameArabic)) throw new ArgumentException("Hotel NameArabic is required", nameof(nameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("Hotel Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(address)) throw new ArgumentException("Hotel Address is required", nameof(address));
        if (string.IsNullOrWhiteSpace(phoneNumber)) throw new ArgumentException("Hotel PhoneNumber is required", nameof(phoneNumber));
        if (starRating is < 1 or > 5) throw new ArgumentOutOfRangeException(nameof(starRating), "StarRating must be between 1 and 5.");
        if (pricePerNight < 0) throw new ArgumentOutOfRangeException(nameof(pricePerNight), "PricePerNight cannot be negative.");
        ArgumentNullException.ThrowIfNull(geoLocation);

        Id = id.ToLowerInvariant();
        CityId = cityId.ToLowerInvariant();
        Name = name;
        NameArabic = nameArabic;
        Description = description;
        StarRating = starRating;
        Address = address;
        PhoneNumber = phoneNumber;
        PricePerNight = pricePerNight;
        GeoLocation = geoLocation;
        ImageUrl = string.IsNullOrWhiteSpace(imageUrl) ? null : imageUrl.Trim();
    }
}
