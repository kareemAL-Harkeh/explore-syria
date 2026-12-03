using Explorer.Domain.Places.Entities;
using Xunit;

namespace Explorer.Tests;

public class PlaceEntityTests
{
    [Fact]
    public void Create_NormalizesIdentifiers_AndCategory()
    {
        var place = Place.Create(
            "DAMASCUS-UMAYYAD", "DAMASCUS", "Umayyad Mosque", "الجامع الأموي",
            "Historic mosque", "HISTORICAL", latitude: 33.511, longitude: 36.306);

        Assert.Equal("damascus-umayyad", place.Id);
        Assert.Equal("damascus", place.CityId);
        Assert.Equal("historical", place.Category);
    }

    [Theory]
    [InlineData(-91, 36)]
    [InlineData(91, 36)]
    public void Create_RejectsLatitudeOutsideValidRange(double latitude, double longitude)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => Place.Create(
            "place-1", "city-1", "Place", "مكان", "Description", "historical",
            latitude: latitude, longitude: longitude));
    }

    [Theory]
    [InlineData(-181, 33)]
    [InlineData(181, 33)]
    public void Create_RejectsLongitudeOutsideValidRange(double longitude, double latitude)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => Place.Create(
            "place-1", "city-1", "Place", "مكان", "Description", "historical",
            latitude: latitude, longitude: longitude));
    }

    [Fact]
    public void Create_RejectsMissingArabicName()
    {
        Assert.Throws<ArgumentException>(() => Place.Create(
            "place-1", "city-1", "Place", " ", "Description", "historical"));
    }
}
