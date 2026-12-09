using Explorer.Domain.CarRentals.Entities;
using Explorer.Domain.Content.Entities;
using Explorer.Domain.Favorites.Entities;
using Explorer.Domain.Notifications.Entities;
using Explorer.Domain.Reviews.Entities;
using Explorer.Domain.Trips.Entities;
using Explorer.Domain.Social.Entities;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Hotels.Entities;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Users.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Explorer.Infrastructure.Data;

public class ExplorerDbContext : IdentityDbContext<ApplicationUser>
{
    public ExplorerDbContext(DbContextOptions<ExplorerDbContext> options) : base(options)
    {
    }

    public DbSet<Region> Regions => Set<Region>();
    public DbSet<City> Cities => Set<City>();
    public DbSet<Place> Places => Set<Place>();
    public DbSet<Hotel> Hotels => Set<Hotel>();
    public DbSet<CarRental> CarRentals => Set<CarRental>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<PostLike> PostLikes => Set<PostLike>();
    public DbSet<UserFollow> UserFollows => Set<UserFollow>();
    public DbSet<PostReport> PostReports => Set<PostReport>();
    public DbSet<SiteContent> SiteContents => Set<SiteContent>();
    public DbSet<Favorite> Favorites => Set<Favorite>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Trip> Trips => Set<Trip>();
    public DbSet<TripStop> TripStops => Set<TripStop>();

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        base.OnConfiguring(optionsBuilder);
        optionsBuilder.ConfigureWarnings(w => w.Ignore(RelationalEventId.PendingModelChangesWarning));
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ExplorerDbContext).Assembly);

        // 1. ApplicationUser Config
        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(u => u.FullName).HasMaxLength(150).IsRequired();
            entity.Property(u => u.Address).HasMaxLength(250);
            entity.Property(u => u.UserRole).HasMaxLength(30).IsRequired();
            entity.Property(u => u.CreatedAt).IsRequired();
        });

        // 2. Region Config
        modelBuilder.Entity<Region>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.Highlights).HasColumnType("text[]").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");

            entity.OwnsOne(e => e.GeoLocation, geo =>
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

            entity.HasMany(r => r.Cities)
                .WithOne(c => c.Region)
                .HasForeignKey(c => c.RegionId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 3. City Config
        modelBuilder.Entity<City>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.RegionId).HasColumnType("text").IsRequired();
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");

            entity.OwnsOne(e => e.GeoLocation, geo =>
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

            entity.HasIndex(e => e.RegionId);
            entity.HasOne(e => e.Region)
                  .WithMany(r => r.Cities)
                  .HasForeignKey(e => e.RegionId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // 4. Place Config
        modelBuilder.Entity<Place>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.CityId).HasColumnType("text").IsRequired();
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.Category).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");
            entity.Property(e => e.Latitude).HasColumnType("double precision");
            entity.Property(e => e.Longitude).HasColumnType("double precision");

            entity.HasIndex(e => e.CityId);
            entity.HasIndex(e => e.Category);

            entity.HasOne(e => e.City)
                  .WithMany(c => c.Places)
                  .HasForeignKey(e => e.CityId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // 5. Post Config
        modelBuilder.Entity<Post>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Content).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasMaxLength(500).IsRequired();
            entity.Property(e => e.AuthorId).HasMaxLength(50).IsRequired();
            entity.Property(e => e.AuthorName).HasMaxLength(150).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();

            entity.Property(e => e.RegionId).HasColumnType("text");
            entity.HasIndex(e => e.RegionId);
            entity.HasOne(e => e.Region)
                  .WithMany()
                  .HasForeignKey(e => e.RegionId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.Property(e => e.Category).HasMaxLength(50);
            entity.HasIndex(e => e.Category);

            entity.HasMany(p => p.Comments)
                  .WithOne()
                  .HasForeignKey(c => c.PostId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(p => p.Likes)
                  .WithOne()
                  .HasForeignKey(l => l.PostId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Comment>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Text).HasMaxLength(1000).IsRequired();
            entity.Property(e => e.UserId).HasMaxLength(50).IsRequired();
            entity.Property(e => e.UserName).HasMaxLength(150).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
        });

        modelBuilder.Entity<PostLike>(entity =>
        {
            entity.HasKey(l => new { l.PostId, l.UserId });
            entity.Property(l => l.UserId).HasMaxLength(50).IsRequired();
            entity.Property(l => l.LikedAt).IsRequired();
        });

        modelBuilder.Entity<UserFollow>(entity =>
        {
            entity.ToTable("UserFollows");
            entity.HasKey(x => new { x.FollowerId, x.FollowedId });
            entity.Property(x => x.FollowerId).HasMaxLength(450).IsRequired();
            entity.Property(x => x.FollowedId).HasMaxLength(450).IsRequired();
            entity.Property(x => x.CreatedAt).IsRequired();
            entity.HasIndex(x => x.FollowedId);
            entity.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.FollowerId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.FollowedId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PostReport>(entity =>
        {
            entity.ToTable("PostReports");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.ReporterId).HasMaxLength(450).IsRequired();
            entity.Property(x => x.Reason).HasMaxLength(80).IsRequired();
            entity.Property(x => x.Details).HasMaxLength(1000);
            entity.Property(x => x.Status).HasMaxLength(20).IsRequired();
            entity.Property(x => x.ReviewedBy).HasMaxLength(450);
            entity.HasIndex(x => new { x.PostId, x.ReporterId }).IsUnique();
            entity.HasIndex(x => x.Status);
            entity.HasOne<Post>().WithMany().HasForeignKey(x => x.PostId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.ReporterId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.ReviewedBy).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<SiteContent>(entity =>
        {
            entity.ToTable("SiteContents");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.ContentType).HasMaxLength(40).IsRequired();
            entity.Property(x => x.Title).HasMaxLength(200).IsRequired();
            entity.Property(x => x.Description).HasColumnType("text").IsRequired();
            entity.Property(x => x.Tag).HasMaxLength(80);
            entity.Property(x => x.Accent).HasMaxLength(20);
            entity.Property(x => x.ImageUrl).HasMaxLength(500);
            entity.Property(x => x.Season).HasMaxLength(20);
            entity.Property(x => x.RegionId).HasMaxLength(100);
            entity.HasIndex(x => new { x.ContentType, x.Season, x.IsPublished, x.SortOrder });
        });

        // Static Seed Data Initialization
        SeedInitialData(modelBuilder);
    }

    private static void SeedInitialData(ModelBuilder modelBuilder)
    {
        var seedRegions = new List<Region>
        {
            Region.Create("damascus", "Damascus", "دمشق", "One of the oldest continuously inhabited cities...", ["Umayyad Mosque", "Old City Souks"]),
            Region.Create("aleppo", "Aleppo", "حلب", "Ancient Aleppo, with its magnificent citadel...", ["Aleppo Citadel", "Ancient Souks"]),
            Region.Create("homs", "Homs", "حمص", "Located at the heart of Syria...", ["Krak des Chevalier"]),
            Region.Create("latakia", "Latakia", "اللاذقية", "Syria's principal port city...", ["Ugarit Ruins"]),
            Region.Create("tartus", "Tartus", "طرطوس", "A historic coastal city...", ["Arwad Island"]),
            Region.Create("hama", "Hama", "حماة", "Famous for its ancient wooden norias...", ["Historic Norias"]),
            Region.Create("idlib", "Idlib", "إدلب", "The Idlib region contains some of Syria's most remarkable ancient sites...", ["Dead Cities"]),
            Region.Create("ar-raqqah", "Ar-Raqqah", "الرقة", "Once the summer capital of the Abbasid Caliphate...", ["Abbasid Palace Ruins"]),
            Region.Create("deir-ez-zor", "Deir ez-Zor", "دير الزور", "Gateway to the ancient sites of the Euphrates Valley...", ["Dura-Europos"]),
            Region.Create("al-hasakah", "Al-Hasakah", "الحسكة", "The northeastern region of Syria...", ["Tell Brak"]),
            Region.Create("rif-dimashq", "Rif Dimashq", "ريف دمشق", "The countryside surrounding Damascus...", ["Maalula"]),
            Region.Create("daraa", "Daraa", "درعا", "Southern Syria's gateway to the ancient Roman province...", ["Bosra Roman Theater"]),
            Region.Create("as-suwayda", "As-Suwayda", "السويداء", "Home to the ancient Nabataean city...", ["Shahba"]),
            Region.Create("quneitra", "Quneitra", "القنيطرة", "Located in the scenic Golan Heights region...", ["Golan Heights Views"])
        };

        var seedCities = new List<City>
        {
            // === Main Capital Cities ===
            City.Create("damascus-city", "damascus", "Damascus", "دمشق", "Damascus is the capital and one of the oldest continuously inhabited cities in the world.", "/assets/damascus.jpg"),
            City.Create("aleppo-city", "aleppo", "Aleppo", "حلب", "Aleppo is a major historic city known for its citadel and ancient souks.", "/assets/aleppo.jpg"),
            City.Create("homs-city", "homs", "Homs", "حمص", "Homs is a central Syrian city with an important strategic and cultural heritage.", "/assets/homs.jpg"),
            City.Create("latakia-city", "latakia", "Latakia", "اللاذقية", "Latakia is the main Syrian coastal city and the province's commercial hub.", "/assets/latakia.jpg"),
            City.Create("tartus-city", "tartus", "Tartus", "طرطوس", "Tartus is a historic coastal city and an important harbor on the Mediterranean.", "/assets/tartus.jpg"),
            City.Create("hama-city", "hama", "Hama", "حماة", "Hama is famous for its historic norias and riverfront monuments.", "/assets/hama.jpg"),
            City.Create("idlib-city", "idlib", "Idlib", "إدلب", "Idlib is a northwest Syrian city with strong historical and rural significance.", "/assets/idlib.jpg"),
            City.Create("raqqa-city", "ar-raqqah", "Raqqa", "الرقة", "Raqqa is an ancient Euphrates city with deep historical layers.", "/assets/raqqa.jpg"),
            City.Create("deir-ez-zor-city", "deir-ez-zor", "Deir ez-Zor", "دير الزور", "Deir ez-Zor is a major Euphrates city with a long trading and cultural heritage.", "/assets/deir-ez-zor.jpg"),
            City.Create("hasakah-city", "al-hasakah", "Hasakah", "الحسكة", "Hasakah is a northeastern city with strong Mesopotamian and local heritage.", "/assets/hasakah.jpg"),
            City.Create("daraa-city", "daraa", "Daraa", "درعا", "Daraa is a southern Syrian city with a strategic and historical role.", "/assets/daraa.jpg"),
            City.Create("suwayda-city", "as-suwayda", "As-Suwayda", "السويداء", "As-Suwayda is a mountain city known for its heritage and local identity.", "/assets/suwayda.jpg"),
            City.Create("quneitra-city", "quneitra", "Quneitra", "القنيطرة", "Quneitra is a frontier city in the Golan region with exceptional scenery.", "/assets/quneitra.jpg"),

            // === Latakia Sub-cities ===
            City.Create("latakia-ras-shamra", "latakia", "Ras Shamra", "رأس شمرا", "Historic area hosting the ancient kingdom of Ugarit.", "/assets/latakia.jpg"),
            City.Create("latakia-jableh", "latakia", "Jableh", "جبلة", "A coastal city south of Latakia with a rich maritime and Roman history.", "/assets/jableh.jpg"),
            City.Create("latakia-al-haffa", "latakia", "Al-Haffa", "الحفة", "A mountain town east of Latakia near Saladin's castle.", "/assets/haffa.jpg"),
            City.Create("latakia-salnfa", "latakia", "Salnfa", "صلنفة", "A scenic mountain town known for its cool climate and nature.", "/assets/salnfa.jpg"),
            City.Create("latakia-kessab", "latakia", "Kessab", "كسب", "A highland town famous for its pine forests and mountain views.", "/assets/kessab.jpg"),
            City.Create("latakia-mashqita", "latakia", "Mashqita", "مشقيتا", "Famous for its seven lakes and beautiful forest scenery.", "/assets/mashqita.jpg"),
            City.Create("latakia-ras-al-basit", "latakia", "Ras al-Basit", "رأس البسيط", "A coastal area with black sand beaches and scenic views.", "/assets/basit.jpg"),

            // === Tartus Sub-cities ===
            City.Create("tartus-arwad", "tartus", "Arwad Island", "جزيرة أرواد", "The only inhabited island on the Syrian coast.", "/assets/arwad.jpg"),
            City.Create("tartus-baniyas", "tartus", "Baniyas", "بانياس", "A coastal city north of Tartus overlooked by Marqab Castle.", "/assets/baniyas.jpg"),
            City.Create("tartus-safita", "tartus", "Safita", "صافيتا", "A mountainous city noted for its White Tower fortress.", "/assets/safita.jpg"),
            City.Create("tartus-mishta-al-halo", "tartus", "Mishta al-Halo", "مشتى الحلو", "A popular mountain resort town in the Tartus countryside.", "/assets/mishta.jpg"),
            City.Create("tartus-dreikish", "tartus", "Dreikish", "الدريكيش", "Famous for its mineral water springs and lush nature.", "/assets/dreikish.jpg"),
            City.Create("tartus-al-qadmus", "tartus", "Al-Qadmus", "القدموس", "A historic mountainous town in the Tartus countryside.", "/assets/qadmus.jpg"),

            // === Idlib Sub-cities ===
            City.Create("idlib-saraqib", "idlib", "Saraqib", "سراقب", "A strategic town near the ancient kingdom of Ebla.", "/assets/saraqib.jpg"),
            City.Create("idlib-jabal-al-zawiya", "idlib", "Jabal al-Zawiya", "جبل الزاوية", "A mountain region hosting the ancient Dead Cities like Al-Bara.", "/assets/zawiya.jpg"),
            City.Create("idlib-harem", "idlib", "Harem", "حارم", "Known for its historical castle and fresh water springs.", "/assets/harem.jpg"),
            City.Create("idlib-ariha", "idlib", "Ariha", "أريحا", "A scenic town at the foot of Mount Arba'in, famous for cherry orchards.", "/assets/ariha.jpg"),

            // === Hama Sub-cities ===
            City.Create("hama-al-ghab", "hama", "Al-Ghab / Qalaat al-Madiq", "الغاب / قلعة المضيق", "Area hosting the ancient ruins of Apamea.", "/assets/apamea.jpg"),
            City.Create("hama-masyaf", "hama", "Masyaf", "مصياف", "A mountain city renowned for its Ismailite fortress.", "/assets/masyaf.jpg"),
            City.Create("hama-al-hamraa", "hama", "Al-Hamraa", "الحمراء", "Located in the eastern desert, hosting Qasr Ibn Wardan.", "/assets/hamraa.jpg"),
            City.Create("hama-wadi-al-uyoun", "hama", "Wadi al-Uyoun", "وادي العيون", "A mountain resort town famous for its numerous freshwater springs.", "/assets/wadi_uyoun.jpg"),
            City.Create("hama-taybat-al-imam", "hama", "Taybat al-Imam", "طيبة الإمام", "Home to the largest intact Byzantine floor mosaic in the world.", "/assets/tayba.jpg"),

            // === Aleppo Sub-cities ===
            City.Create("aleppo-darat-izza", "aleppo", "Darat Izza / Mt. Simeon", "دارة عزة / جبل سمعان", "Hosts the monumental St. Simeon Monastery.", "/assets/simeon.jpg"),
            City.Create("aleppo-afrin", "aleppo", "Afrin", "عفرين", "Famous for olive groves and Lake Midanki.", "/assets/afrin.jpg"),
            City.Create("aleppo-azaz", "aleppo", "Azaz / Kafr Janneh", "أعزاز / كفرجنة", "A northern district featuring scenic summer resorts.", "/assets/azaz.jpg"),

            // === Raqqa Sub-cities ===
            City.Create("raqqa-al-tabqa", "ar-raqqah", "Al-Tabqa", "الطبقة", "Home to the Euphrates Dam and Qal'at Ja'bar island castle.", "/assets/tabqa.jpg"),
            City.Create("raqqa-rasafa", "ar-raqqah", "Resafa", "الرصافة", "Ancient desert city also known as Sergiopolis.", "/assets/rasafa.jpg"),

            // === Hasakah Sub-cities ===
            City.Create("hasakah-ras-al-ain", "al-hasakah", "Ras al-Ain", "رأس العين", "Border town famous for ancient Tell Halaf and natural springs.", "/assets/ras_ain.jpg"),
            City.Create("hasakah-amuda", "al-hasakah", "Amuda", "عامودا", "Host to ancient Hurrian sites like Tell Mozan.", "/assets/amuda.jpg"),
            City.Create("hasakah-al-malikiyah", "al-hasakah", "Al-Malikiyah", "المالكية", "Located in the far northeast near the Ain Diwar Roman bridge.", "/assets/malikiyah.jpg"),

            // === Deir ez-Zor Sub-cities ===
            City.Create("deir-ez-zor-al-bukamal", "deir-ez-zor", "Al-Bukamal", "البوكمال", "Euphrates border district hosting Mari and Dura-Europos.", "/assets/bukamal.jpg"),
            City.Create("deir-ez-zor-al-mayadin", "deir-ez-zor", "Al-Mayadin", "الميادين", "Host to the historical Rahba Castle.", "/assets/mayadin.jpg"),

            // === Homs Sub-cities ===
            City.Create("homs-talkalakh", "homs", "Talkalakh / Krak", "تلكلخ / الحصن", "Home to Krak des Chevaliers and Wadi al-Nasara.", "/assets/talkalakh.jpg"),
            City.Create("homs-palmyra", "homs", "Palmyra", "تدمر", "The famous ancient oasis and archaeological jewel in the desert.", "/assets/palmyra.jpg"),

            // === Rif Dimashq Sub-cities ===
            City.Create("rif-dimashq-maalula", "rif-dimashq", "Maalula", "معلولة", "Historic mountain village where Western Aramaic is still spoken.", "/assets/maalula.jpg"),
            City.Create("rif-dimashq-saidnaya", "rif-dimashq", "Saidnaya", "صيدنايا", "A major Christian pilgrimage site in the Qalamoun mountains.", "/assets/saidnaya.jpg"),
            City.Create("rif-dimashq-sayyida-zeinab", "rif-dimashq", "Sayyida Zeinab", "السيدة زينب", "A major religious shrine town south of Damascus.", "/assets/zeinab.jpg"),
            City.Create("rif-dimashq-bloudan", "rif-dimashq", "Bloudan & Zabadani", "بلودان والزبداني", "Premier mountain resort towns known for fresh air and snow.", "/assets/bloudan.jpg"),
            City.Create("rif-dimashq-wadi-barada", "rif-dimashq", "Wadi Barada", "وادي بردى", "Valley surrounding the Barada river and Ain al-Fijah spring.", "/assets/barada.jpg"),

            // === As-Suwayda Sub-cities ===
            City.Create("as-suwayda-shahba", "as-suwayda", "Shahba", "شهبا", "Ancient Philippopolis, rich with Roman mosaics and theater.", "/assets/shahba.jpg"),
            City.Create("as-suwayda-salkhad", "as-suwayda", "Salkhad", "صلخد", "Southern town known for its Ayyubid basalt castle.", "/assets/salkhad.jpg"),
            City.Create("as-suwayda-qanawat", "as-suwayda", "Qanawat", "قنوات", "Decapolis city with Roman temples and ruins amidst oak forests.", "/assets/qanawat.jpg"),
            City.Create("as-suwayda-al-qurya", "as-suwayda", "Al-Qurya", "القريّا", "Hometown of Sultan Pasha al-Atrash with a national monument.", "/assets/qurya.jpg"),

            // === Daraa Sub-cities ===
            City.Create("daraa-busra-al-sham", "daraa", "Busra al-Sham", "بصرى الشام", "UNESCO site famous for its black basalt Roman theater.", "/assets/busra.jpg"),
            City.Create("daraa-izra", "daraa", "Izra", "إزرع", "Home to St. George Church, one of the oldest active churches.", "/assets/izra.jpg"),
            City.Create("daraa-tell-shehab", "daraa", "Tell Shehab", "تل شهاب", "Famous for its natural waterfalls and ancient watermills.", "/assets/shehab.jpg"),
            City.Create("daraa-muzeirib", "daraa", "Muzeirib", "المزيريب", "Known for its freshwater lake and scenic surroundings.", "/assets/muzeirib.jpg"),

            // === Quneitra Sub-cities ===
            City.Create("quneitra-banyas", "quneitra", "Banias Golan", "بانياس الجولان", "Features Nimrod Fortress and the Banyas waterfalls.", "/assets/banyas_golan.jpg"),
            City.Create("quneitra-khan-arnabah", "quneitra", "Khan Arnabah / Al-Fawwar", "خان أرنبة / الفوار", "Key administrative town with freshwater springs.", "/assets/khan_arnabah.jpg")
        };

        var seedPlaces = new List<Place>
        {
            // === 1. Latakia ===
            Place.Create("latakia-ugarit", "latakia-ras-shamra", "Ugarit (Tell Ras Shamra)", "تل رأس شمرا (أوغاريت)", "Cradle of the first alphabet in history and site of the Royal Palace.", "archaeological"),
            Place.Create("latakia-saladin-castle", "latakia-al-haffa", "Citadel of Saladin", "قلعة صلاح الدين الأيوبي", "UNESCO-listed mountain fortress surrounded by deep ravines.", "historical"),
            Place.Create("latakia-jableh-amphitheater", "latakia-jableh", "Roman Theater of Jableh", "المسرح الروماني بجبلة", "One of the best-preserved Roman amphitheaters on the Syrian coast.", "historical"),
            Place.Create("latakia-salnfa-resort", "latakia-salnfa", "Salnfa Resort", "صلنفة", "Famous mountain resort with cool weather and views over Mt. Nabi Yunis.", "nature"),
            Place.Create("latakia-kessab-town", "latakia-kessab", "Kessab Town", "كسب", "Border town combining pine forest slopes with Mediterranean views.", "nature"),
            Place.Create("latakia-mashqita-lakes", "latakia-mashqita", "Mashqita Seven Lakes", "مشقيتا والبحيرات السبع", "Stunning lakes and pine islets surrounding the October 16th Dam.", "nature"),
            Place.Create("latakia-wadi-qandil", "latakia-city", "Wadi Qandil Beach", "وادي قنديل", "Open beach with dark sand nestled between mountains and sea.", "nature"),
            Place.Create("latakia-ras-al-basit", "latakia-ras-al-basit", "Ras al-Basit Cape", "رأس البسيط", "Scenic coastal bay with calm waters suitable for swimming and diving.", "nature"),

            // === 2. Tartus ===
            Place.Create("tartus-arwad-island", "tartus-arwad", "Arwad Island & Citadel", "جزيرة وقلعة أرواد", "Syria's only inhabited island, famous for ship-building and sea fort.", "historical"),
            Place.Create("tartus-marqab-castle", "tartus-baniyas", "Marqab Castle (Margat)", "قلعة المرقب", "Massive black basalt Knights Hospitaller castle overlooking the sea.", "historical"),
            Place.Create("tartus-safita-tower", "tartus-safita", "White Tower of Safita", "برج صافيتا (البرج الأبيض)", "Crusader keep housing a church below and military hall above.", "historical"),
            Place.Create("tartus-amrit-site", "tartus-city", "Amrit Archaeological Site", "عمريت الأثري", "Ancient Phoenician site featuring a rock-cut water temple and stadium.", "archaeological"),
            Place.Create("tartus-dwayyat-cave", "tartus-mishta-al-halo", "Dwayyat Cave", "مغارة الضوايات", "Limestone cave known for stalactites, stalagmites, and light shafts.", "nature"),
            Place.Create("tartus-mishta-al-halo", "tartus-mishta-al-halo", "Mishta al-Halo Resort", "مشتى الحلو", "Famous mountain summer resort town with lush greenery and hotels.", "nature"),
            Place.Create("tartus-dreikish-springs", "tartus-dreikish", "Dreikish Mineral Springs", "الدريكيش ونبعها", "Capital of mineral water in Syria, surrounded by red-roofed houses.", "nature"),

            // === 3. Idlib ===
            Place.Create("idlib-ebla-site", "idlib-saraqib", "Ebla (Tell Mardikh)", "موقع إيبلا (تل مرديخ)", "Capital of Ebla kingdom where thousands of cuneiform tablets were found.", "archaeological"),
            Place.Create("idlib-al-bara", "idlib-jabal-al-zawiya", "Al-Bara Dead City", "البارة", "Largest Dead City in Idlib with stone houses, presses, and pyramid tombs.", "archaeological"),
            Place.Create("idlib-qalb-lozeh", "idlib-city", "Qalb Lozeh Church", "كنيسة قلب لوزة", "5th-century Syrian Byzantine church, prototype for Romanesque architecture.", "archaeological"),
            Place.Create("idlib-harem-castle", "idlib-harem", "Harem Castle", "قلعة حارم", "Historic castle built on a hilltop overlooking orchards and border plains.", "historical"),
            Place.Create("idlib-jabal-arbain", "idlib-ariha", "Ariha & Mt. Arba'in", "أريحا وجبل الأربعين", "Resort town at the foot of Mt. Arba'in, surrounded by cherry groves.", "nature"),
            Place.Create("idlib-harem-springs", "idlib-harem", "Harem Springs", "عيون وحمامات حارم", "Freshwater natural springs surrounded by greenery and dining areas.", "nature"),

            // === 4. Hama ===
            Place.Create("hama-norias", "hama-city", "Norias of Hama", "نواعير حماة", "World's largest historic wooden water wheels along the Orontes river.", "cultural"),
            Place.Create("hama-azm-palace", "hama-city", "Azm Palace of Hama", "قصر العظم بحماة", "Ottoman architectural masterpiece with marble halls and fountains.", "cultural"),
            Place.Create("hama-apamea", "hama-al-ghab", "Apamea Colonnade", "آثار وأعمدة أفاميا", "Greco-Roman city featuring a 2km long main street with spiral columns.", "archaeological"),
            Place.Create("hama-masyaf-castle", "hama-masyaf", "Masyaf Castle", "قلعة مصياف", "Mountain fortress famous as the historic headquarters of the Ismailis.", "historical"),
            Place.Create("hama-qasr-ibn-wardan", "hama-al-hamraa", "Qasr Ibn Wardan", "قصر ابن وردان", "6th-century Byzantine complex built of black basalt and red brick.", "archaeological"),
            Place.Create("hama-wadi-al-uyoun", "hama-wadi-al-uyoun", "Wadi al-Uyoun", "وادي العيون", "Mountain valley town featuring dozens of waterfalls and natural springs.", "nature"),
            Place.Create("hama-taybat-mosaic", "hama-taybat-al-imam", "Taybat al-Imam Mosaic", "لوحة فسيفساء طيبة الإمام", "Largest intact Byzantine floor mosaic in the world from the 5th century.", "cultural"),

            // === 5. Aleppo ===
            Place.Create("aleppo-citadel", "aleppo-city", "Citadel of Aleppo", "قلعة حلب", "One of the oldest and largest castles worldwide, sitting atop a huge mound.", "historical"),
            Place.Create("aleppo-covered-souks", "aleppo-city", "Ancient Covered Souks", "أسواق حلب القديمة", "World's longest covered historic market network spanning 13 km.", "cultural"),
            Place.Create("aleppo-st-simeon", "aleppo-darat-izza", "Church of St. Simeon Stylites", "دير القديس سمعان العمودي", "Byzantine basilica surrounding the pillar of St. Simeon Stylites.", "historical"),
            Place.Create("aleppo-al-jdeideh", "aleppo-city", "Al-Jdeideh Quarter", "حي الجديدة والتراثيات", "Historic Ottoman quarter with courtyard mansions like Beit Ghazaleh.", "cultural"),
            Place.Create("aleppo-cyrrhus", "aleppo-city", "Cyrrhus (Nebi Houri)", "موقع نبي هوري", "Roman site featuring a well-preserved theater, bridges, and pyramid tomb.", "archaeological"),
            Place.Create("aleppo-midanki-lake", "aleppo-afrin", "Lake Midanki", "بحيرة ميدانكي", "Freshwater reservoir surrounded by olive groves, popular for recreation.", "nature"),
            Place.Create("aleppo-kafr-janneh", "aleppo-azaz", "Kafr Janneh Waterfalls", "شلالات كفرجنة", "Scenic mountain resort area with restaurants near waterfalls and woods.", "nature"),

            // === 6. Raqqa ===
            Place.Create("raqqa-walls-baghdad-gate", "raqqa-city", "Raqqa Walls & Baghdad Gate", "أسوار الرقة وباب بغداد", "Abbasid-era mud-brick walls and the grand historical Baghdad Gate.", "historical"),
            Place.Create("raqqa-great-mosque", "raqqa-city", "Great Mosque of Raqqa", "الجامع العتيق", "8th-century Abbasid mosque featuring a iconic round brick minaret.", "historical"),
            Place.Create("raqqa-qalat-jaabar", "raqqa-al-tabqa", "Qal'at Ja'bar", "قلعة جعبر", "Castle turned island fortress in Lake Assad opposite Tabqa Dam.", "historical"),
            Place.Create("raqqa-resafa", "raqqa-rasafa", "Resafa (Sergiopolis)", "آثار الرصافة", "Desert city built of glowing gypsum stone with massive cisterns.", "archaeological"),
            Place.Create("raqqa-lake-assad", "raqqa-al-tabqa", "Lake Assad & Tabqa Dam", "بحيرة الأسد وسد الفرات", "Syria's largest reservoir lake, great for boat trips and fishing.", "nature"),

            // === 7. Hasakah ===
            Place.Create("hasakah-tell-halaf", "hasakah-ras-al-ain", "Tell Halaf (Guzana)", "تل حلف", "Ancient site giving its name to Halaf culture, famous for basalt statues.", "archaeological"),
            Place.Create("hasakah-tell-brak", "hasakah-city", "Tell Brak (Eye Temple)", "تل براك (معبد العيون)", "Early Mesopotamian city where thousands of alabaster 'eye idols' were found.", "archaeological"),
            Place.Create("hasakah-tell-mozan", "hasakah-amuda", "Tell Mozan (Urkesh)", "تل موزان (أوركيش)", "Capital of the ancient Hurrians with royal palace and stone staircases.", "archaeological"),
            Place.Create("hasakah-jabal-abd-al-aziz", "hasakah-city", "Jabal Abd al-Aziz Nature Reserve", "محمية جبل عبد العزيز", "Mountainous nature reserve covered with wild pistachio trees.", "nature"),
            Place.Create("hasakah-ras-al-ain-springs", "hasakah-ras-al-ain", "Ras al-Ain Mineral Springs", "ينابيع رأس العين", "Cluster of natural hot and sulfur springs, historical source of Khabur River.", "nature"),
            Place.Create("hasakah-ain-diwar-bridge", "hasakah-al-malikiyah", "Ain Diwar Roman Bridge", "جسر عين ديوار البازلتي", "Basalt Roman bridge near the Tigris carved with zodiac symbols.", "historical"),

            // === 8. Deir ez-Zor ===
            Place.Create("deir-ez-zor-dura-europos", "deir-ez-zor-al-bukamal", "Dura-Europos", "دورا أوروبوس", "The 'Pompeii of the East', ancient city with early church and synagogue frescoes.", "archaeological"),
            Place.Create("deir-ez-zor-mari", "deir-ez-zor-al-bukamal", "Mari (Tell Hariri)", "مملكة ماري (تل الحريري)", "Bronze Age superpower famous for Zimri-Lim's palace and tablet archives.", "archaeological"),
            Place.Create("deir-ez-zor-rahba-castle", "deir-ez-zor-al-mayadin", "Rahba Castle", "قلعة الرحبة", "Islamic fortress atop a hill overlooking the Euphrates valley.", "historical"),
            Place.Create("deir-ez-zor-hanging-bridge", "deir-ez-zor-city", "Suspension Bridge", "الجسر المعلق", "Iconic pedestrian bridge built in 1927 over the Euphrates River.", "cultural"),
            Place.Create("deir-ez-zor-hawijat-sakr", "deir-ez-zor-city", "Hawijat Sakr River Island", "حويجة صكر والجزر النهرية", "Lush island in the middle of the Euphrates with riverfront parks.", "nature"),

            // === 9. Homs ===
            Place.Create("homs-krak-des-chevaliers", "homs-talkalakh", "Krak des Chevaliers", "قلعة الحصن", "The world's premier preserved Crusader castle and UNESCO site.", "historical"),
            Place.Create("homs-khalid-mosque", "homs-city", "Khalid ibn al-Walid Mosque", "جامع خالد بن الوليد", "Ottoman-style grand mosque built with ablaq black-and-white stone.", "cultural"),
            Place.Create("homs-um-al-zennar", "homs-city", "Church of Saint Mary of the Holy Belt", "كنيسة أم زنار", "1st-century church holding the venerated Holy Belt of the Virgin Mary.", "cultural"),
            Place.Create("homs-palmyra-ruins", "homs-palmyra", "Ancient Palmyra Ruins", "مدينة وآثار تدمر", "UNESCO oasis city featuring the Colonnade, Theater, Tombs, and Bel Temple.", "archaeological"),
            Place.Create("homs-fakhr-al-din-castle", "homs-palmyra", "Fakhr-al-Din al-Ma'ni Castle", "قلعة فخر الدين المعني", "13th-century hilltop castle with views of Palmyra oasis.", "historical"),
            Place.Create("homs-wadi-al-nasara", "homs-talkalakh", "Wadi al-Nasara (Valley of Christians)", "وادي النضارة (وادي النصارى)", "Scenic mountain resort valley including Marmarita and Al-Nasirah.", "nature"),
            Place.Create("homs-st-george-monastery", "homs-talkalakh", "St. George Monastery Al-Humayra", "دير مار جرجس الحميراء", "6th-century monastery in Wadi al-Nasara holding rare icons.", "cultural"),

            // === 10. Damascus ===
            Place.Create("damascus-old-city", "damascus-city", "Old Damascus & City Walls", "دمشق القديمة وأسوارها", "UNESCO ancient city with stone alleys, courtyards, and Roman gates.", "cultural"),
            Place.Create("damascus-umayyad-mosque", "damascus-city", "Umayyad Mosque", "الجامع الأموي الكبير", "Masterpiece of Islamic architecture with golden mosaics and shrines.", "cultural"),
            Place.Create("damascus-citadel", "damascus-city", "Citadel of Damascus", "قلعة دمشق", "Ayyubid-Mamluk medieval fortress at the corner of the Old City.", "historical"),
            Place.Create("damascus-azm-palace", "damascus-city", "Azm Palace", "قصر العظم", "Pinnacle of Ottoman-Damascene residential architecture and folk museum.", "cultural"),
            Place.Create("damascus-al-hamidiyah", "damascus-city", "Al-Hamidiyah Souk", "سوق الحميدية", "Famous covered bazaar leading to the Roman Temple of Jupiter arches.", "cultural"),
            Place.Create("damascus-tekkiye-sulaymaniyya", "damascus-city", "Tekkiye Sulaymaniyya", "التكية السليمانية", "Sinan-designed Ottoman complex housing a handicraft market.", "cultural"),
            Place.Create("damascus-st-ananias", "damascus-city", "Chapel of Saint Ananias", "كنيسة القديس حنانيا", "Underground ancient church linked to the conversion of St. Paul.", "cultural"),
            Place.Create("damascus-mount-qasioun", "damascus-city", "Mount Qasioun Lookout", "جبل قاسيون", "Mountain overlooking Damascus offering iconic panoramic city views.", "nature"),

            // === 11. Rif Dimashq ===
            Place.Create("rif-dimashq-maalula-village", "rif-dimashq-maalula", "Maalula Village & Monasteries", "بلدة ومعالم معلولة", "Mountain town with St. Thecla Gorge and St. Sergius Monastery.", "cultural"),
            Place.Create("rif-dimashq-saidnaya-monastery", "rif-dimashq-saidnaya", "Convent of Our Lady of Saidnaya", "دير سيدة صيدنايا", "6th-century Byzantine hilltop pilgrimage monastery.", "cultural"),
            Place.Create("rif-dimashq-sayyida-zeinab", "rif-dimashq-sayyida-zeinab", "Sayyida Zeinab Shrine", "مقام السيدة زينب", "Grand Islamic shrine featuring golden domes and mosaic mirror halls.", "cultural"),
            Place.Create("rif-dimashq-bloudan-resort", "rif-dimashq-bloudan", "Bloudan & Zabadani Resorts", "مصايف بلودان والزبداني", "Cool mountain towns famous for fresh air, orchards, and restaurants.", "nature"),
            Place.Create("rif-dimashq-ain-fijah", "rif-dimashq-wadi-barada", "Wadi Barada & Ain Fijah", "وادي بردى وعين الفيجة", "Picturesque gorge along Barada River with riverside restaurants.", "nature"),
            Place.Create("rif-dimashq-mousa-cave", "rif-dimashq-bloudan", "Mousa Cave Bloudan", "مغارة موسى", "Mountain cave with an underground lake navigable by small boats.", "nature"),

            // === 12. As-Suwayda ===
            Place.Create("as-suwayda-shahba-site", "as-suwayda-shahba", "Shahba (Philippopolis)", "موقع وآثار شهبا", "Roman imperial town with theater, baths, and mosaic museum.", "archaeological"),
            Place.Create("as-suwayda-salkhad-castle", "as-suwayda-salkhad", "Salkhad Castle", "قلعة صلخد", "Ayyubid basalt fortress built on a volcanic hill.", "historical"),
            Place.Create("as-suwayda-qanawat-site", "as-suwayda-qanawat", "Qanawat (Canatha)", "موقع قنوات الأثري", "Decapolis city with Roman temples (Serai) nestled in oak trees.", "archaeological"),
            Place.Create("as-suwayda-dahr-al-jabal", "suwayda-city", "Dahr al-Jabal Heights", "ظهر الجبل", "Highland plateau with apple orchards, dams, and mountain retreats.", "nature"),
            Place.Create("as-suwayda-ariqa-cave", "suwayda-city", "Ariqa Lava Cave", "مغارة عريقة البازلتية", "Natural volcanic lava tube cave system.", "nature"),
            Place.Create("as-suwayda-al-qurya-monument", "as-suwayda-al-qurya", "Al-Qurya Martyrs Monument", "صرح الشهداء (القريّا)", "National shrine and museum of Sultan Pasha al-Atrash.", "cultural"),

            // === 13. Daraa ===
            Place.Create("daraa-bosra-amphitheater", "daraa-busra-al-sham", "Bosra Citadel & Roman Theater", "مسرح وقلعة بصرى الشام", "World's most complete black basalt Roman theater inside an Ayyubid citadel.", "archaeological"),
            Place.Create("daraa-omari-mosque", "daraa-busra-al-sham", "Al-Omari Mosque & Bahira Monastery", "الجامع العمري ودير بحيرى", "Early Islamic mosque and Byzantine monk cell in basalt stone.", "historical"),
            Place.Create("daraa-izra-st-george", "daraa-izra", "St. George Church Izra", "كنيسة مار جرجس بإزرع", "One of the oldest continuously operating churches in the world (515 AD).", "cultural"),
            Place.Create("daraa-tell-shehab-falls", "daraa-tell-shehab", "Tell Shehab Waterfalls", "شلالات وتل شهاب", "Natural waterfall dropping into a green gorge with old watermills.", "nature"),
            Place.Create("daraa-muzeirib-lake", "daraa-muzeirib", "Muzeirib Lake", "بحيرة ومتنزه المزيريب", "Freshwater lake surrounded by greenery and fishing boats.", "nature"),
            Place.Create("daraa-yarmouk-valley", "daraa-city", "Yarmouk Basin Valley", "وادي اليرموك", "Lush gorges with green hills, olive trees, and banana groves.", "nature"),

            // === 14. Quneitra (Golan) ===
            Place.Create("quneitra-old-town", "quneitra-city", "Liberated Quneitra City", "مدينة القنيطرة المحررة", "Liberated regional capital housing the old Saraya and hospital.", "historical"),
            Place.Create("quneitra-nimrod-fortress", "quneitra-banyas", "Nimrod Fortress (Subayba)", "قلعة الصبيبة (نمرود)", "Massive Ayyubid-Mamluk castle overlooking the Hula valley.", "historical"),
            Place.Create("quneitra-banyas-waterfalls", "quneitra-banyas", "Banias Springs & Waterfalls", "نبع وشلالات بانياس", "Natural spring emerging from a mountain cave into lush waterfalls.", "nature"),
            Place.Create("quneitra-mount-hermon", "quneitra-city", "Mount Hermon (Jabal al-Sheikh)", "جبل الشيخ (حرمون)", "Highest peak in Syria, snow-capped and ideal for mountain scenery.", "nature"),
            Place.Create("quneitra-fawwar-spring", "quneitra-khan-arnabah", "Ras Nabaa al-Fawwar", "بركة رأس نبع الفوار", "Abundant freshwater spring forms a large pond lined with parks.", "nature"),
            Place.Create("quneitra-birket-ram", "quneitra-city", "Birket Ram (Lake Ram)", "بحيرة مسعدة (بركة رام)", "Natural circular crater lake surrounded by apple and cherry orchards.", "nature")
        };

        var regionSeedData = seedRegions.Select(r => new
        {
            r.Id,
            r.Name,
            r.NameArabic,
            r.Description,
            r.Highlights,
            r.ImageUrl
        }).ToArray();

        var citySeedData = seedCities.Select(c => new
        {
            c.Id,
            c.RegionId,
            c.Name,
            c.NameArabic,
            c.Description,
            c.ImageUrl
        }).ToArray();

        modelBuilder.Entity<Region>().HasData(regionSeedData);
        modelBuilder.Entity<City>().HasData(citySeedData);
        modelBuilder.Entity<Place>().HasData(seedPlaces);

        modelBuilder.Entity<Region>().OwnsOne(r => r.GeoLocation).HasData(
            seedRegions.Select(r => new
            {
                RegionId = r.Id,
                Latitude = r.GeoLocation.Latitude,
                Longitude = r.GeoLocation.Longitude
            }).ToArray()
        );

        modelBuilder.Entity<City>().OwnsOne(c => c.GeoLocation).HasData(
            seedCities.Select(c => new
            {
                CityId = c.Id,
                Latitude = c.GeoLocation.Latitude,
                Longitude = c.GeoLocation.Longitude
            }).ToArray()
        );
    }
}