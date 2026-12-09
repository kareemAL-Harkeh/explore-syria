using Explorer.Domain.Hotels.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Explorer.Infrastructure.Persistence.Configurations;

public class HotelConfiguration : IEntityTypeConfiguration<Hotel>
{
    public void Configure(EntityTypeBuilder<Hotel> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.CityId)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Name)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.NameArabic)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.Description)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.StarRating)
            .IsRequired();

        builder.Property(x => x.Address)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.PhoneNumber)
            .HasColumnType("text")
            .IsRequired();

        builder.Property(x => x.PricePerNight)
            .HasColumnType("numeric(18,2)")
            .IsRequired();

        builder.Property(x => x.ImageUrl)
            .HasColumnType("text");

        builder.OwnsOne(x => x.GeoLocation, geo =>
        {
            geo.Property(g => g.Latitude)
                .HasColumnName("Latitude")
                .HasColumnType("double precision")
                .IsRequired();

            geo.Property(g => g.Longitude)
                .HasColumnName("Longitude")
                .HasColumnType("double precision")
                .IsRequired();
        });

        builder.HasIndex(x => x.CityId);

        builder.HasOne(x => x.City)
            .WithMany(c => c.Hotels)
            .HasForeignKey(x => x.CityId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
