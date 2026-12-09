using Explorer.Domain.Places.Entities;
using Explorer.Domain.Trips.Entities;
using Explorer.Domain.Users.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Explorer.Infrastructure.Persistence.Configurations;

public class TripConfiguration : IEntityTypeConfiguration<Trip>
{
    public void Configure(EntityTypeBuilder<Trip> builder)
    {
        builder.ToTable("Trips");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.UserId).HasMaxLength(450).IsRequired();
        builder.Property(x => x.Title).HasMaxLength(Trip.MaxTitleLength).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(Trip.MaxDescriptionLength);
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.UpdatedAt).IsRequired();

        builder.HasIndex(x => new { x.UserId, x.UpdatedAt });

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class TripStopConfiguration : IEntityTypeConfiguration<TripStop>
{
    public void Configure(EntityTypeBuilder<TripStop> builder)
    {
        builder.ToTable("TripStops");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.PlaceId).HasColumnType("text").IsRequired();
        builder.Property(x => x.DayNumber).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(TripStop.MaxNoteLength);

        builder.HasIndex(x => new { x.TripId, x.DayNumber, x.SortOrder });

        builder.HasOne<Trip>()
            .WithMany()
            .HasForeignKey(x => x.TripId)
            .OnDelete(DeleteBehavior.Cascade);

        // Deleting a place also removes it from every itinerary.
        builder.HasOne<Place>()
            .WithMany()
            .HasForeignKey(x => x.PlaceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
