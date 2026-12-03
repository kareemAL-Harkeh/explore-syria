using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Common.ValueObjects;

namespace Explorer.Domain.CarRentals.Entities;

public class CarRental
{
    public string Id { get; private set; } = null!;
    public string CityId { get; private set; } = null!;
    public string CompanyName { get; private set; } = null!;
    public string CompanyNameArabic { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public string Address { get; private set; } = null!;
    public string PhoneNumber { get; private set; } = null!;
    public decimal DailyRateStartingFrom { get; private set; }
    public bool HasDriverOption { get; private set; }
    public GeoLocation GeoLocation { get; private set; } = null!;

    public virtual City? City { get; private set; }

    private CarRental() { } // EF Core

    public CarRental(
        string id,
        string cityId,
        string companyName,
        string companyNameArabic,
        string description,
        string address,
        string phoneNumber,
        decimal dailyRateStartingFrom,
        bool hasDriverOption,
        GeoLocation geoLocation)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("CarRental Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(cityId)) throw new ArgumentException("CityId is required", nameof(cityId));
        if (string.IsNullOrWhiteSpace(companyName)) throw new ArgumentException("CarRental CompanyName is required", nameof(companyName));
        if (string.IsNullOrWhiteSpace(companyNameArabic)) throw new ArgumentException("CarRental CompanyNameArabic is required", nameof(companyNameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("CarRental Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(address)) throw new ArgumentException("CarRental Address is required", nameof(address));
        if (string.IsNullOrWhiteSpace(phoneNumber)) throw new ArgumentException("CarRental PhoneNumber is required", nameof(phoneNumber));
        if (dailyRateStartingFrom < 0) throw new ArgumentOutOfRangeException(nameof(dailyRateStartingFrom), "DailyRateStartingFrom cannot be negative.");
        ArgumentNullException.ThrowIfNull(geoLocation);

        Id = id.ToLowerInvariant();
        CityId = cityId.ToLowerInvariant();
        CompanyName = companyName;
        CompanyNameArabic = companyNameArabic;
        Description = description;
        Address = address;
        PhoneNumber = phoneNumber;
        DailyRateStartingFrom = dailyRateStartingFrom;
        HasDriverOption = hasDriverOption;
        GeoLocation = geoLocation;
    }

    public static CarRental Create(
        string id,
        string cityId,
        string companyName,
        string companyNameArabic,
        string description,
        string address,
        string phoneNumber,
        decimal dailyRateStartingFrom,
        bool hasDriverOption,
        GeoLocation geoLocation)
    {
        return new CarRental(id, cityId, companyName, companyNameArabic, description, address, phoneNumber, dailyRateStartingFrom, hasDriverOption, geoLocation);
    }

    public void UpdateDetails(
        string id,
        string cityId,
        string companyName,
        string companyNameArabic,
        string description,
        string address,
        string phoneNumber,
        decimal dailyRateStartingFrom,
        bool hasDriverOption,
        GeoLocation geoLocation)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new ArgumentException("CarRental Id is required", nameof(id));
        if (string.IsNullOrWhiteSpace(cityId)) throw new ArgumentException("CityId is required", nameof(cityId));
        if (string.IsNullOrWhiteSpace(companyName)) throw new ArgumentException("CarRental CompanyName is required", nameof(companyName));
        if (string.IsNullOrWhiteSpace(companyNameArabic)) throw new ArgumentException("CarRental CompanyNameArabic is required", nameof(companyNameArabic));
        if (string.IsNullOrWhiteSpace(description)) throw new ArgumentException("CarRental Description is required", nameof(description));
        if (string.IsNullOrWhiteSpace(address)) throw new ArgumentException("CarRental Address is required", nameof(address));
        if (string.IsNullOrWhiteSpace(phoneNumber)) throw new ArgumentException("CarRental PhoneNumber is required", nameof(phoneNumber));
        if (dailyRateStartingFrom < 0) throw new ArgumentOutOfRangeException(nameof(dailyRateStartingFrom), "DailyRateStartingFrom cannot be negative.");
        ArgumentNullException.ThrowIfNull(geoLocation);

        Id = id.ToLowerInvariant();
        CityId = cityId.ToLowerInvariant();
        CompanyName = companyName;
        CompanyNameArabic = companyNameArabic;
        Description = description;
        Address = address;
        PhoneNumber = phoneNumber;
        DailyRateStartingFrom = dailyRateStartingFrom;
        HasDriverOption = hasDriverOption;
        GeoLocation = geoLocation;
    }
}
