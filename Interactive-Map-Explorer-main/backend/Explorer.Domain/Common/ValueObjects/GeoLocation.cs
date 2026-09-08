namespace Explorer.Domain.Common.ValueObjects;

public sealed record GeoLocation
{
    public double Latitude { get; }
    public double Longitude { get; }

    public GeoLocation(double latitude, double longitude)
    {
        if (latitude is < -90 or > 90)
            throw new ArgumentOutOfRangeException(nameof(latitude), "Latitude must be between -90 and 90 degrees.");

        if (longitude is < -180 or > 180)
            throw new ArgumentOutOfRangeException(nameof(longitude), "Longitude must be between -180 and 180 degrees.");

        Latitude = latitude;
        Longitude = longitude;
    }

    public static GeoLocation? Create(double? latitude, double? longitude)
    {
        if (!latitude.HasValue || !longitude.HasValue) return null;
        return new GeoLocation(latitude.Value, longitude.Value);
    }
}