// Explorer.Infrastructure.Data/ExplorerDbContext.cs
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Users.Entities;
using Explorer.Domain.Posts.Entities; // 🌟 استيراد الدومين الجديد للبوستات
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Explorer.Infrastructure.Data;

public class ExplorerDbContext : IdentityDbContext<ApplicationUser>
{
    public ExplorerDbContext(DbContextOptions<ExplorerDbContext> options) : base(options)
    {
    }

    public DbSet<Region> Regions { get; set; }
    public DbSet<Place> Places { get; set; }
    
    // 🌟 تسجيل جداول الدومين الجديد للـ EF Core
    public DbSet<Post> Posts { get; set; }
    public DbSet<Comment> Comments { get; set; }
    public DbSet<PostLike> PostLikes { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        base.OnConfiguring(optionsBuilder);
        
        // كبت وتحييد تحذير التغييرات المعلقة لتجنب توقف الـ CLI أثناء التحديث البرمجي
        optionsBuilder.ConfigureWarnings(w => w.Ignore(RelationalEventId.PendingModelChangesWarning));
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ==================== 1. تهيئة جدول الـ ApplicationUser المخصص ====================
        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(u => u.FullName).HasMaxLength(150).IsRequired();
            entity.Property(u => u.Address).HasMaxLength(250);
            entity.Property(u => u.UserRole).HasMaxLength(30).IsRequired();
            entity.Property(u => u.CreatedAt).IsRequired();
        });

        // ==================== 2. تهيئة جداول الـ Entities الأساسية ====================
        modelBuilder.Entity<Region>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.Highlights).HasColumnType("text[]").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");

            entity.HasMany(r => r.Places)
                  .WithOne(p => p.Region)
                  .HasForeignKey(p => p.RegionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Place>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.RegionId).HasColumnType("text").IsRequired();
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.Category).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");

            entity.HasIndex(e => e.RegionId);
            entity.HasOne(e => e.Region)
                  .WithMany(r => r.Places)
                  .HasForeignKey(e => e.RegionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ==================== 3. تهيئة إعدادات الـ Posts والعلاقات (Fluent API) ====================
        modelBuilder.Entity<Post>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Content).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasMaxLength(500).IsRequired();
            entity.Property(e => e.AuthorId).HasMaxLength(50).IsRequired();
            entity.Property(e => e.AuthorName).HasMaxLength(150).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();

            // 🌟 RegionName (نص حر) صار RegionId — FK حقيقي على Regions.Id (نفس النوع: text)
            entity.Property(e => e.RegionId).HasColumnType("text");
            entity.HasIndex(e => e.RegionId);
            entity.HasOne(e => e.Region)
                  .WithMany() // ما ضفنا Posts navigation على Region لعدم الحاجة حالياً؛ ممكن تضاف لاحقاً
                  .HasForeignKey(e => e.RegionId)
                  .OnDelete(DeleteBehavior.SetNull); // حذف منطقة ما لازم يحذف البوستات المرتبطة فيها

            // 🌟 فئة المنشور — نفس منطق Place.Category (نص حر، بدون قيد قائمة ثابتة بمستوى الداتابيس)
            entity.Property(e => e.Category).HasMaxLength(50);
            entity.HasIndex(e => e.Category);

            // إعداد علاقة واحد إلى متعدد مع التعليقات مع الحذف التلقائي
            entity.HasMany(p => p.Comments)
                  .WithOne()
                  .HasForeignKey(c => c.PostId)
                  .OnDelete(DeleteBehavior.Cascade);

            // إعداد علاقة واحد إلى متعدد مع الإعجابات مع الحذف التلقائي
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
            // 🌟 مفتاح مركب مدمج لضمان عدم تكرار اللايك لنفس المستخدم على نفس البوست
            entity.HasKey(l => new { l.PostId, l.UserId });
            entity.Property(l => l.UserId).HasMaxLength(50).IsRequired();
            entity.Property(l => l.LikedAt).IsRequired();
        });

        // ==================== 4. ضخ الجغرافيا التلقائي (Seed Regions & Places) ====================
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

        var seedPlaces = new List<Place>
        {
            Place.Create("damascus-umayyad-mosque", "damascus", "Umayyad Mosque", "الجامع الأموي", "One of the largest and oldest mosques...", "historical"),
            Place.Create("damascus-citadel", "damascus", "Damascus Citadel", "قلعة دمشق", "A large medieval fortified palace...", "historical"),
            Place.Create("damascus-azm-palace", "damascus", "Azm Palace", "قصر العظم", "An 18th-century Ottoman palace...", "cultural"),
            Place.Create("aleppo-citadel", "aleppo", "Citadel of Aleppo", "قلعة حلب", "One of the oldest and largest castles...", "historical"),
            Place.Create("aleppo-covered-souks", "aleppo", "Ancient Covered Souks", "أسواق حلب القديمة", "The largest covered historic market...", "cultural"),
            Place.Create("homs-krak-des-chevaliers", "homs", "Krak des Chevaliers", "قلعة الحصن", "Perhaps the finest example of Crusader castle...", "historical"),
            Place.Create("latakia-ugarit", "latakia", "Ugarit Archaeological Site", "أوغاريت", "Ancient Bronze Age port city...", "archaeological"),
            Place.Create("latakia-saladin-castle", "latakia", "Saladin Castle", "قلعة صلاح الدين", "A spectacular fortress perched on a mountain...", "historical"),
            Place.Create("daraa-bosra-theater", "daraa", "Bosra Roman Theater", "المسرح الروماني في بصرى", "The best-preserved Roman theater...", "archaeological"),
            Place.Create("hama-norias", "hama", "Norias of Hama", "نواعير حماة", "Giant wooden water wheels...", "cultural"),
            Place.Create("rif-dimashq-maalula", "rif-dimashq", "Maalula", "معلولا", "An ancient village nestled...", "cultural"),
            Place.Create("deir-ez-zor-dura-europos", "deir-ez-zor", "Dura-Europos", "دورا أوروبوس", "An ancient Hellenistic city...", "archaeological"),
            Place.Create("as-suwayda-shahba", "as-suwayda", "Shahba", "شهبا", "Birthplace of Roman Emperor...", "archaeological"),
            Place.Create("idlib-dead-cities", "idlib", "Dead Cities", "المدن الميتة", "A remarkable collection of over 700 abandoned settlements...", "archaeological")
        };

        modelBuilder.Entity<Region>().HasData(seedRegions);
        modelBuilder.Entity<Place>().HasData(seedPlaces);

        // ==================== 5. ضخ بيانات الـ Identity التلقائية (Roles & Users) ====================
        const string adminRoleId = "roles-admin-guid-001";
        const string userRoleId = "roles-user-guid-002";
        const string influencerRoleId = "roles-influencer-guid-003";

        modelBuilder.Entity<IdentityRole>().HasData(
            new IdentityRole { Id = adminRoleId, Name = "Admin", NormalizedName = "ADMIN" },
            new IdentityRole { Id = userRoleId, Name = "User", NormalizedName = "USER" },
            new IdentityRole { Id = influencerRoleId, Name = "Influencer", NormalizedName = "INFLUENCER" }
        );

        var hasher = new PasswordHasher<ApplicationUser>();
        var staticSeedTime = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        // حساب الآدمن
        var adminUser = new ApplicationUser
        {
            Id = "user-admin-001",
            UserName = "admin@interactive-map.local",
            NormalizedUserName = "ADMIN@INTERACTIVE-MAP.LOCAL",
            Email = "admin@interactive-map.local",
            NormalizedEmail = "ADMIN@INTERACTIVE-MAP.LOCAL",
            EmailConfirmed = true,
            FullName = "System Administrator",
            Address = "Damascus Head Office",
            DateOfBirth = new DateTime(1995, 5, 15, 0, 0, 0, DateTimeKind.Utc),
            UserRole = "Admin",
            CreatedAt = staticSeedTime,
            SecurityStamp = "STATIC-STAMP-FOR-ADMIN-USER-001",
            ConcurrencyStamp = "STATIC-CONCURRENCY-FOR-ADMIN-USER-001"
        };
        adminUser.PasswordHash = hasher.HashPassword(adminUser, "Admin123!");

        // حساب مستخدم قياسي
        var standardUser = new ApplicationUser
        {
            Id = "user-standard-002",
            UserName = "kareem@explorer.local",
            NormalizedUserName = "KAREEM@EXPLORER.LOCAL",
            Email = "kareem@explorer.local",
            NormalizedEmail = "KAREEM@EXPLORER.LOCAL",
            EmailConfirmed = true,
            FullName = "Kareem Firas",
            Address = "Aleppo, Syria",
            DateOfBirth = new DateTime(2001, 8, 20, 0, 0, 0, DateTimeKind.Utc),
            UserRole = "User",
            CreatedAt = staticSeedTime,
            SecurityStamp = "STATIC-STAMP-FOR-STANDARD-USER-002",
            ConcurrencyStamp = "STATIC-CONCURRENCY-FOR-STANDARD-USER-002"
        };
        standardUser.PasswordHash = hasher.HashPassword(standardUser, "User123!");

        // حساب إنفلونسر
        var influencerUser = new ApplicationUser
        {
            Id = "user-influencer-003",
            UserName = "traveler.syria@influencers.local",
            NormalizedUserName = "TRAVELER.SYRIA@INFLUENCERS.LOCAL",
            Email = "traveler.syria@influencers.local",
            NormalizedEmail = "TRAVELER.SYRIA@INFLUENCERS.LOCAL",
            EmailConfirmed = true,
            FullName = "Syrian Explorer Influencer",
            Address = "Latakia, Syria",
            DateOfBirth = new DateTime(1998, 3, 10, 0, 0, 0, DateTimeKind.Utc),
            UserRole = "Influencer",
            CreatedAt = staticSeedTime,
            SecurityStamp = "STATIC-STAMP-FOR-INFLUENCER-USER-003",
            ConcurrencyStamp = "STATIC-CONCURRENCY-FOR-INFLUENCER-USER-003"
        };
        influencerUser.PasswordHash = hasher.HashPassword(influencerUser, "Influencer123!");

        modelBuilder.Entity<ApplicationUser>().HasData(adminUser, standardUser, influencerUser);

        // ربط الجداول المتقاطعة للـ Identity
        modelBuilder.Entity<IdentityUserRole<string>>().HasData(
            new IdentityUserRole<string> { UserId = "user-admin-001", RoleId = adminRoleId },
            new IdentityUserRole<string> { UserId = "user-standard-002", RoleId = userRoleId },
            new IdentityUserRole<string> { UserId = "user-influencer-003", RoleId = influencerRoleId }
        );

        // ==================== 6. ضخ منشورات المجتمع التلقائية (Seed Posts) ====================
        var post1Guid = Guid.Parse("00000000-0000-0000-0000-000000000001");
        var post2Guid = Guid.Parse("00000000-0000-0000-0000-000000000002");

        modelBuilder.Entity<Post>().HasData(
            new 
            {
                Id = post1Guid,
                Title = "سحر دمشق القديمة وحاراتها التاريخية",
                Content = "الجامع الأموي، الشوارع المرصوفة بالحصى، ورائحة الياسمين الدمشقي التي تفوح من بيوتها الأثرية. جولة لا تُنسى في أقدم عاصمة مأهولة في التاريخ.",
                ImageUrl = "/umayyad.jpg",
                AuthorId = "user-influencer-003", // منشورة بواسطة الـ Influencer المعرف بالأعلى
                AuthorName = "Syrian Explorer Influencer",
                RegionId = "damascus", // 🌟 صار Id حقيقي بدل النص "دمشق"
                Category = "تاريخية",
                CreatedAt = staticSeedTime
            },
            new 
            {
                Id = post2Guid,
                Title = "شموخ قلعة حلب التاريخية",
                Content = "تعتبر قلعة حلب إحدى أقدم وأكبر القلاع في العالم. صمدت عبر العصور لتشهد على عظمة الحضارات التي مرت على هذه المدينة العريقة.",
                ImageUrl = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
                AuthorId = "user-admin-001", // منشورة بواسطة الـ Admin
                AuthorName = "System Administrator",
                RegionId = "aleppo", // 🌟 صار Id حقيقي بدل النص "حلب"
                Category = "قلاع",
                CreatedAt = staticSeedTime
            }
        );

        // ضخ تعليق أولي تلقائي على المنشور الأول لربط البيانات بشكل متكامل
        modelBuilder.Entity<Comment>().HasData(
            new 
            {
                Id = Guid.Parse("00000000-0000-0000-0000-100000000001"),
                PostId = post1Guid,
                UserId = "user-standard-002", // معلق بواسطة حساب كريم (المستخدم العادي)
                UserName = "Kareem Firas",
                Text = "مكان ساحر جداً، تصوير رائع كوتش!",
                CreatedAt = staticSeedTime
            }
        );
    }
}
