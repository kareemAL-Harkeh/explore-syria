using Explorer.Domain.Content.Entities;
using Explorer.Domain.Social.Entities;
using Xunit;

namespace Explorer.Tests;

public class SocialAndContentEntityTests
{
    [Fact]
    public void UserFollow_RejectsSelfFollow()
    {
        Assert.Throws<ArgumentException>(() => new UserFollow("same-user", "same-user"));
    }

    [Fact]
    public void UserFollow_StoresFollowerAndFollowedIds()
    {
        var follow = new UserFollow("follower", "creator");
        Assert.Equal("follower", follow.FollowerId);
        Assert.Equal("creator", follow.FollowedId);
    }

    [Fact]
    public void PostReport_RequiresReason()
    {
        Assert.Throws<ArgumentException>(() => new PostReport(Guid.NewGuid(), "user-1", " ", null));
    }

    [Fact]
    public void PostReport_OnlyAcceptsReviewStatuses()
    {
        var report = new PostReport(Guid.NewGuid(), "user-1", "Spam", null);
        Assert.Throws<ArgumentException>(() => report.Review("Deleted", "admin-1"));
        report.Review("Reviewed", "admin-1");
        Assert.Equal("Reviewed", report.Status);
        Assert.Equal("admin-1", report.ReviewedBy);
    }

    [Fact]
    public void SiteContent_RequiresSeason()
    {
        Assert.Throws<ArgumentException>(() => new SiteContent(
            "Destination", "Description", "Tag", null,
            null, null, 1, true));
    }

    [Fact]
    public void SiteContent_IsAlwaysASeasonalRecommendation()
    {
        var item = new SiteContent(
            "Destination", "Description", "Tag", null,
            "summer", "latakia", 1, true);

        Assert.Equal("SeasonalRecommendation", item.ContentType);
        Assert.Equal("summer", item.Season);
    }
}
