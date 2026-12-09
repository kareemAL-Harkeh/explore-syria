using Explorer.Application.Common;
using Explorer.Domain.Common;
using Explorer.Domain.Favorites.Entities;
using Explorer.Domain.Notifications.Entities;
using Explorer.Domain.Reviews.Entities;
using Explorer.Domain.Trips.Entities;
using Xunit;

namespace Explorer.Tests;

public class FeatureEntityTests
{
    // ---- target types ---------------------------------------------------------------------

    [Theory]
    [InlineData("place", TargetTypes.Place)]
    [InlineData("Places", TargetTypes.Place)]
    [InlineData(" HOTEL ", TargetTypes.Hotel)]
    [InlineData("hotels", TargetTypes.Hotel)]
    public void TargetTypes_NormalizesKnownValues(string input, string expected)
    {
        Assert.Equal(expected, TargetTypes.Normalize(input));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("city")]
    public void TargetTypes_RejectsUnknownValues(string? input)
    {
        Assert.Null(TargetTypes.Normalize(input));
    }

    // ---- favorites ------------------------------------------------------------------------

    [Fact]
    public void Favorite_NormalizesTypeAndId()
    {
        var favorite = new Favorite("user-1", "places", "  Damascus-Citadel ");
        Assert.Equal(TargetTypes.Place, favorite.TargetType);
        Assert.Equal("damascus-citadel", favorite.TargetId);
    }

    [Fact]
    public void Favorite_RejectsUnsupportedTarget()
    {
        Assert.Throws<ArgumentException>(() => new Favorite("user-1", "city", "damascus"));
        Assert.Throws<ArgumentException>(() => new Favorite("", "place", "damascus"));
    }

    // ---- reviews --------------------------------------------------------------------------

    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public void Review_RejectsRatingOutsideOneToFive(int rating)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new Review("user-1", "Sara", "place", "palmyra", rating, "Great", null));
    }

    [Fact]
    public void Review_TrimsCommentAndKeepsUploadedPhotos()
    {
        var review = new Review("user-1", "Sara", "place", "Palmyra", 5, "  Unforgettable  ",
            new[] { "/uploads/reviews/a.jpg", "/uploads/reviews/a.jpg", "/uploads/reviews/b.png" });

        Assert.Equal("Unforgettable", review.Comment);
        Assert.Equal(2, review.ImageUrls.Length);
        Assert.Equal("palmyra", review.TargetId);
    }

    [Fact]
    public void Review_RejectsExternalAndTraversalPhotoUrls()
    {
        Assert.Throws<ArgumentException>(() =>
            new Review("user-1", "Sara", "place", "palmyra", 4, null, new[] { "https://evil.example/x.jpg" }));
        Assert.Throws<ArgumentException>(() =>
            new Review("user-1", "Sara", "place", "palmyra", 4, null, new[] { "/uploads/reviews/../secret.jpg" }));
    }

    [Fact]
    public void Review_LimitsThePhotoCount()
    {
        var photos = Enumerable.Range(1, Review.MaxImages + 1).Select(i => $"/uploads/reviews/{i}.jpg").ToArray();
        Assert.Throws<ArgumentException>(() =>
            new Review("user-1", "Sara", "hotel", "grand", 3, null, photos));
    }

    [Fact]
    public void Review_UpdateReplacesRatingAndComment()
    {
        var review = new Review("user-1", "Sara", "hotel", "grand", 3, "OK", null);
        review.Update(5, "Much better now", null);

        Assert.Equal(5, review.Rating);
        Assert.Equal("Much better now", review.Comment);
    }

    // ---- notifications --------------------------------------------------------------------

    [Fact]
    public void Notification_IsNotSentToTheActor()
    {
        Assert.Throws<ArgumentException>(() =>
            new Notification("same", "same", "Sara", NotificationTypes.Follow, null, null));
    }

    [Fact]
    public void Notification_LikeAndCommentNeedAPost()
    {
        Assert.Throws<ArgumentException>(() =>
            new Notification("author", "fan", "Fan", NotificationTypes.Like, null, null));
    }

    [Fact]
    public void Notification_MarkReadIsIdempotent()
    {
        var notification = new Notification("author", "fan", "Fan", NotificationTypes.Comment, Guid.NewGuid(), "Story");
        Assert.False(notification.IsRead);

        notification.MarkRead();
        var firstReadAt = notification.ReadAt;
        notification.MarkRead();

        Assert.True(notification.IsRead);
        Assert.Equal(firstReadAt, notification.ReadAt);
    }

    // ---- trips ----------------------------------------------------------------------------

    [Fact]
    public void Trip_RequiresATitle()
    {
        Assert.Throws<ArgumentException>(() => new Trip("user-1", "  ", null));
    }

    [Fact]
    public void Trip_UpdateDetailsTrimsValues()
    {
        var trip = new Trip("user-1", "Old title", null);
        trip.UpdateDetails("  Coast weekend ", "  Beaches and castles  ");

        Assert.Equal("Coast weekend", trip.Title);
        Assert.Equal("Beaches and castles", trip.Description);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(Trip.MaxDays + 1)]
    public void TripStop_RejectsDaysOutsideTheRange(int day)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new TripStop(Guid.NewGuid(), "palmyra", day, 0, null));
    }

    [Fact]
    public void TripStop_NormalizesThePlaceId()
    {
        var stop = new TripStop(Guid.NewGuid(), " Palmyra ", 2, 1, "  Sunset  ");
        Assert.Equal("palmyra", stop.PlaceId);
        Assert.Equal("Sunset", stop.Note);
    }

    // ---- image URL rules ------------------------------------------------------------------

    [Theory]
    [InlineData(null, true)]
    [InlineData("", true)]
    [InlineData("/uploads/hotels/a.jpg", true)]
    [InlineData("https://images.example.com/a.jpg", true)]
    [InlineData("//evil.example/a.jpg", false)]
    [InlineData("/uploads/../etc/passwd", false)]
    [InlineData("javascript:alert(1)", false)]
    [InlineData("ftp://example.com/a.jpg", false)]
    public void ImageUrlRules_AcceptsOnlySafeUrls(string? url, bool expected)
    {
        Assert.Equal(expected, ImageUrlRules.IsValid(url));
    }
}
