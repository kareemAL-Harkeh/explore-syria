using Explorer.Domain.Notifications.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Explorer.Infrastructure.Services;

/// <summary>
/// Creates in-app notifications. A failure here must never break the action that triggered it
/// (a like, a comment or a follow), so every method logs and swallows unexpected errors.
/// </summary>
public sealed class NotificationService
{
    private readonly ExplorerDbContext _db;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(ExplorerDbContext db, ILogger<NotificationService> logger)
    {
        _db = db;
        _logger = logger;
    }

    /// <summary>Notifies the post author once per (actor, post) when the post is liked.</summary>
    public Task NotifyPostLikedAsync(Guid postId, string actorId, string actorName, CancellationToken cancellationToken) =>
        SafeAsync(async () =>
        {
            var post = await _db.Posts.AsNoTracking()
                .Where(p => p.Id == postId)
                .Select(p => new { p.AuthorId, p.Title })
                .FirstOrDefaultAsync(cancellationToken);
            if (post is null || post.AuthorId == actorId) return;

            // The toggle may have just removed the like: only notify when it still exists.
            var stillLiked = await _db.PostLikes.AnyAsync(l => l.PostId == postId && l.UserId == actorId, cancellationToken);
            if (!stillLiked) return;

            var alreadyNotified = await _db.Notifications.AnyAsync(n =>
                n.RecipientId == post.AuthorId && n.ActorId == actorId &&
                n.PostId == postId && n.Type == NotificationTypes.Like, cancellationToken);
            if (alreadyNotified) return;

            _db.Notifications.Add(new Notification(post.AuthorId, actorId, actorName, NotificationTypes.Like, postId, post.Title));
            await _db.SaveChangesAsync(cancellationToken);
        });

    /// <summary>Notifies the post author for every new comment written by somebody else.</summary>
    public Task NotifyPostCommentedAsync(Guid postId, string actorId, string actorName, CancellationToken cancellationToken) =>
        SafeAsync(async () =>
        {
            var post = await _db.Posts.AsNoTracking()
                .Where(p => p.Id == postId)
                .Select(p => new { p.AuthorId, p.Title })
                .FirstOrDefaultAsync(cancellationToken);
            if (post is null || post.AuthorId == actorId) return;

            _db.Notifications.Add(new Notification(post.AuthorId, actorId, actorName, NotificationTypes.Comment, postId, post.Title));
            await _db.SaveChangesAsync(cancellationToken);
        });

    /// <summary>Notifies a user once per follower (follow / unfollow loops do not spam).</summary>
    public Task NotifyFollowedAsync(string followedId, string actorId, string actorName, CancellationToken cancellationToken) =>
        SafeAsync(async () =>
        {
            if (followedId == actorId) return;

            var alreadyNotified = await _db.Notifications.AnyAsync(n =>
                n.RecipientId == followedId && n.ActorId == actorId && n.Type == NotificationTypes.Follow, cancellationToken);
            if (alreadyNotified) return;

            _db.Notifications.Add(new Notification(followedId, actorId, actorName, NotificationTypes.Follow, null, null));
            await _db.SaveChangesAsync(cancellationToken);
        });

    private async Task SafeAsync(Func<Task> action)
    {
        try
        {
            await action();
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Could not create a notification.");
        }
    }
}
