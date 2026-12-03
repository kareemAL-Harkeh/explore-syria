namespace Explorer.Domain.Social.Entities;

public class PostReport
{
    public Guid Id { get; private set; }
    public Guid PostId { get; private set; }
    public string ReporterId { get; private set; } = null!;
    public string Reason { get; private set; } = null!;
    public string? Details { get; private set; }
    public string Status { get; private set; } = "Pending";
    public DateTime CreatedAt { get; private set; }
    public DateTime? ReviewedAt { get; private set; }
    public string? ReviewedBy { get; private set; }

    private PostReport() { }

    public PostReport(Guid postId, string reporterId, string reason, string? details)
    {
        if (postId == Guid.Empty) throw new ArgumentException("Post is required.", nameof(postId));
        if (string.IsNullOrWhiteSpace(reporterId)) throw new ArgumentException("Reporter is required.", nameof(reporterId));
        if (string.IsNullOrWhiteSpace(reason)) throw new ArgumentException("A report reason is required.", nameof(reason));
        Id = Guid.NewGuid();
        PostId = postId;
        ReporterId = reporterId;
        Reason = reason.Trim();
        Details = string.IsNullOrWhiteSpace(details) ? null : details.Trim();
        CreatedAt = DateTime.UtcNow;
    }

    public void Review(string status, string reviewerId)
    {
        if (status is not ("Reviewed" or "Dismissed")) throw new ArgumentException("Status must be Reviewed or Dismissed.", nameof(status));
        Status = status;
        ReviewedAt = DateTime.UtcNow;
        ReviewedBy = reviewerId;
    }
}
