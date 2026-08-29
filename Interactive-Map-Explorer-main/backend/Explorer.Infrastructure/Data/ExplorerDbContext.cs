// Explorer.Infrastructure.Data/ExplorerDbContext.cs
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Users.Entities;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Posts.Entities; // 🌟 استيراد الدومين الجديد للبوستات
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Explorer.Infrastructure.Data;

public class ExplorerDbContext : IdentityDbContext<ApplicationUser>
{
    public ExplorerDbContext(DbContextOptions<ExplorerDbContext> options) : base(options)
    {
    }

    public DbSet<Region> Regions { get; set; }
    public DbSet<City> Cities { get; set; }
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

        modelBuilder.Entity<City>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.RegionId).HasColumnType("text").IsRequired();
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");

            entity.HasIndex(e => e.RegionId);
            entity.HasOne(e => e.Region)
                  .WithMany(r => r.Cities)
                  .HasForeignKey(e => e.RegionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Place>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnType("text").IsRequired();
            entity.Property(e => e.RegionId).HasColumnType("text").IsRequired();
            entity.Property(e => e.CityId).HasColumnType("text");
            entity.Property(e => e.Name).HasColumnType("text").IsRequired();
            entity.Property(e => e.NameArabic).HasColumnType("text").IsRequired();
            entity.Property(e => e.Description).HasColumnType("text").IsRequired();
            entity.Property(e => e.Category).HasColumnType("text").IsRequired();
            entity.Property(e => e.ImageUrl).HasColumnType("text");

            entity.HasIndex(e => e.RegionId);
            entity.HasIndex(e => e.CityId);
            entity.HasOne(e => e.Region)
                  .WithMany(r => r.Places)
                  .HasForeignKey(e => e.RegionId)
                  .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.City)
                  .WithMany(c => c.Places)
                  .HasForeignKey(e => e.CityId)
                  .OnDelete(DeleteBehavior.SetNull);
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

        var seedCities = new List<City>
        {
            City.Create("damascus-city", "damascus", "Damascus", "دمشق", "Damascus is the capital and one of the oldest continuously inhabited cities in the world.", "/assets/111.jfif"),
            City.Create("aleppo-city", "aleppo", "Aleppo", "حلب", "Aleppo is a major historic city known for its citadel and ancient souks.", "/assets/22.jfif"),
            City.Create("homs-city", "homs", "Homs", "حمص", "Homs is a central Syrian city with an important strategic and cultural heritage.", "/assets/33.jfif"),
            City.Create("latakia-city", "latakia", "Latakia", "اللاذقية", "Latakia is the main Syrian coastal city and the province's commercial hub.", "/assets/111.jfif"),
            City.Create("tartus-city", "tartus", "Tartus", "طرطوس", "Tartus is a historic coastal city and an important harbor on the Mediterranean.", "/assets/22.jfif"),
            City.Create("hama-city", "hama", "Hama", "حماة", "Hama is famous for its historic norias and riverfront monuments.", "/assets/33.jfif"),
            City.Create("idlib-city", "idlib", "Idlib", "إدلب", "Idlib is a northwest Syrian city with strong historical and rural significance.", "/assets/111.jfif"),
            City.Create("raqqa-city", "ar-raqqah", "Raqqa", "الرقة", "Raqqa is an ancient Euphrates city with deep historical layers.", "/assets/22.jfif"),
            City.Create("deir-ez-zor-city", "deir-ez-zor", "Deir ez-Zor", "دير الزور", "Deir ez-Zor is a major Euphrates city with a long trading and cultural heritage.", "/assets/33.jfif"),
            City.Create("hasakah-city", "al-hasakah", "Hasakah", "الحسكة", "Hasakah is a northeastern city with strong Mesopotamian and local heritage.", "/assets/111.jfif"),
            City.Create("daraa-city", "daraa", "Daraa", "درعا", "Daraa is a southern Syrian city with a strategic and historical role.", "/assets/22.jfif"),
            City.Create("suwayda-city", "as-suwayda", "As-Suwayda", "السويداء", "As-Suwayda is a mountain city known for its heritage and local identity.", "/assets/33.jfif"),
            City.Create("quneitra-city", "quneitra", "Quneitra", "القنيطرة", "Quneitra is a frontier city in the Golan region with exceptional scenery.", "/assets/111.jfif"),

            City.Create("rif-dimashq-douma", "rif-dimashq", "Douma", "دوما", "A major city in the eastern Ghouta region near Damascus.", "/assets/111.jfif"),
            City.Create("rif-dimashq-jaramana", "rif-dimashq", "Jaramana", "جرمانا", "A large urban area adjacent to Damascus and known for its dense population.", "/assets/22.jfif"),
            City.Create("rif-dimashq-dariya", "rif-dimashq", "Dariya", "داريا", "Dariya is a prominent city southwest of Damascus with historical depth.", "/assets/33.jfif"),
            City.Create("rif-dimashq-anbik", "rif-dimashq", "Al-Nabk", "النبك", "A city in the Qalamoun area north of Damascus.", "/assets/111.jfif"),
            City.Create("rif-dimashq-yabrud", "rif-dimashq", "Yabrud", "يبرود", "A key city in the Qalamoun mountains, known for its mountainous setting.", "/assets/22.jfif"),
            City.Create("rif-dimashq-zabadani", "rif-dimashq", "Zabadani", "الزبداني", "A mountainous city in the northwest of Damascus famed for its climate and nature.", "/assets/33.jfif"),
            City.Create("rif-dimashq-qatana", "rif-dimashq", "Qatana", "قطنا", "Qatana lies southwest of Damascus and is close to the Lebanese border.", "/assets/111.jfif"),
            City.Create("rif-dimashq-sahnaya", "rif-dimashq", "Sahnaya", "صحنايا", "An important urban settlement in the Damascus countryside.", "/assets/22.jfif"),

            City.Create("aleppo-manbij", "aleppo", "Manbij", "منبج", "Manbij is a large northern Syrian city near the Euphrates region.", "/assets/111.jfif"),
            City.Create("aleppo-al-bab", "aleppo", "Al-Bab", "الباب", "Al-Bab is an important city northeast of Aleppo.", "/assets/22.jfif"),
            City.Create("aleppo-azaz", "aleppo", "Azaz", "أعزاز", "Azaz is a major northern city near the Turkish border.", "/assets/33.jfif"),
            City.Create("aleppo-afrin", "aleppo", "Afrin", "عفرين", "Afrin is a city in the northwestern countryside of Aleppo, celebrated for olive cultivation.", "/assets/111.jfif"),
            City.Create("aleppo-jarablus", "aleppo", "Jarablus", "جرابلس", "Jarablus is located on the Euphrates near the Turkish border.", "/assets/22.jfif"),
            City.Create("aleppo-ain-al-arab", "aleppo", "Ain al-Arab", "عين العرب", "Ain al-Arab is a northern city near the Turkish frontier, often called Kobani.", "/assets/33.jfif"),
            City.Create("aleppo-as-safira", "aleppo", "As-Safira", "السفيرة", "As-Safira is a city southeast of Aleppo with industrial importance.", "/assets/111.jfif"),

            City.Create("homs-palmyra", "homs", "Palmyra", "تدمر", "Palmyra is a famous oasis and archaeological city in the Syrian desert.", "/assets/111.jfif"),
            City.Create("homs-al-qusayr", "homs", "Al-Qusayr", "القصير", "Al-Qusayr is a city southwest of Homs near the Lebanese border.", "/assets/22.jfif"),
            City.Create("homs-tall-kalakh", "homs", "Tall Kalakh", "تل كلخ", "Tall Kalakh is a city west of Homs near the Lebanese frontier.", "/assets/33.jfif"),
            City.Create("homs-ar-rastan", "homs", "Ar-Rastan", "الرستن", "Ar-Rastan is a city north of Homs on the Euphrates tributary area.", "/assets/111.jfif"),
            City.Create("homs-talkalakh", "homs", "Talkalakh", "تلكلخ", "Talkalakh is a well-known settlement in the rural Homs area.", "/assets/22.jfif"),
            City.Create("homs-al-hawlah", "homs", "Al-Hawlah", "الحولة", "Al-Hawlah is a known local settlement in the Homs countryside.", "/assets/33.jfif"),

            City.Create("latakia-jableh", "latakia", "Jableh", "جبلة", "Jableh is a coastal city south of Latakia with a rich maritime history.", "/assets/111.jfif"),
            City.Create("latakia-al-haffa", "latakia", "Al-Haffa", "الحفة", "Al-Haffa is a mountain city east of Latakia near Saladin's castle.", "/assets/22.jfif"),
            City.Create("latakia-al-qardaha", "latakia", "Al-Qardaha", "القرداحة", "Al-Qardaha is a mountainous region city in the Latakia countryside.", "/assets/33.jfif"),
            City.Create("latakia-salnfa", "latakia", "Salnfa", "صلنفة", "Salnfa is a scenic mountain town known for its climate and nature.", "/assets/111.jfif"),

            City.Create("tartus-baniyas", "tartus", "Baniyas", "بانياس", "Baniyas is a coastal city north of Tartus with important industrial facilities.", "/assets/111.jfif"),
            City.Create("tartus-safita", "tartus", "Safita", "صافيتا", "Safita is a mountainous city noted for its fortress and heritage.", "/assets/22.jfif"),
            City.Create("tartus-dreikish", "tartus", "Dreikish", "الدريكيش", "Dreikish is a mountain town famous for its springs and landscape.", "/assets/33.jfif"),
            City.Create("tartus-sheikh-badr", "tartus", "Sheikh Badr", "الشيخ بدر", "A mountain town in the western countryside of Tartus.", "/assets/111.jfif"),
            City.Create("tartus-al-qadmus", "tartus", "Al-Qadmus", "القدموس", "Al-Qadmus is a historic mountainous town in the Tartus countryside.", "/assets/22.jfif"),

            City.Create("hama-salamiyah", "hama", "Salamiyah", "السلمية", "Salamiyah is an eastern city in Hama province with a long historical legacy.", "/assets/111.jfif"),
            City.Create("hama-misyaf", "hama", "Masyaf", "مصياف", "Masyaf is a mountain city renowned for its castle and heritage.", "/assets/22.jfif"),
            City.Create("hama-maharda", "hama", "Maharda", "محردة", "Maharda is a city north of Hama on the Euphrates riverbank.", "/assets/33.jfif"),
            City.Create("hama-suran", "hama", "Suran", "صوران", "Suran is a northern city in Hama province.", "/assets/111.jfif"),
            City.Create("hama-tybat-al-imam", "hama", "Taybat al-Imam", "طيبة الإمام", "A notable northern city in the Hama region.", "/assets/22.jfif"),

            City.Create("idlib-jisr-al-shughur", "idlib", "Jisr al-Shughur", "جسر الشغور", "Jisr al-Shughur is a city west of Idlib near the Euphrates and Turkish border.", "/assets/111.jfif"),
            City.Create("idlib-ar-reeha", "idlib", "Ar-Raiha", "أريحا", "Ar-Raiha is a southern city of Idlib known for its agriculture and geography.", "/assets/22.jfif"),
            City.Create("idlib-maarat-al-numan", "idlib", "Maarat al-Numan", "معرة النعمان", "Maarat al-Numan is a historic city in southern Idlib with a strong cultural reputation.", "/assets/33.jfif"),
            City.Create("idlib-saraqib", "idlib", "Saraqib", "سراقب", "Saraqib is an eastern city of Idlib with strategic importance.", "/assets/111.jfif"),
            City.Create("idlib-dana", "idlib", "Dana", "الدانا", "Dana is an important town in the north of the province.", "/assets/22.jfif"),
            City.Create("idlib-sarmada", "idlib", "Sarmada", "سرمدا", "Sarmada is a notable town in northern Idlib.", "/assets/33.jfif"),

            City.Create("raqqa-al-Tabqa", "ar-raqqah", "Al-Tabqa", "الطبقة", "Al-Tabqa is an important Euphrates city near the Tabaqa dam.", "/assets/111.jfif"),
            City.Create("raqqa-tall-abyad", "ar-raqqah", "Tall Abyad", "تل أبيض", "Tall Abyad is a northern city of Raqqa province on the Turkish border.", "/assets/22.jfif"),
            City.Create("raqqa-ain-issa", "ar-raqqah", "Ain Issa", "عين عيسى", "Ain Issa is a town north of Raqqa with local administrative significance.", "/assets/33.jfif"),
            City.Create("raqqa-al-sabkhah", "ar-raqqah", "Al-Sabkhah", "السبخة", "Al-Sabkhah is a town east of Raqqa on the Euphrates.", "/assets/111.jfif"),

            City.Create("deir-ez-zor-al-mayadin", "deir-ez-zor", "Al-Mayadin", "الميادين", "Al-Mayadin is a large city on the southern bank of the Euphrates.", "/assets/111.jfif"),
            City.Create("deir-ez-zor-al-bukamal", "deir-ez-zor", "Al-Bukamal", "البوكمال", "Al-Bukamal is an eastern city on the Euphrates near the Iraqi border.", "/assets/22.jfif"),
            City.Create("deir-ez-zor-muhasan", "deir-ez-zor", "Muhasan", "موحسن", "Muhasan is a town on the Euphrates east of Deir ez-Zor.", "/assets/33.jfif"),
            City.Create("deir-ez-zor-al-asharah", "deir-ez-zor", "Al-Asharah", "العشارة", "Al-Asharah lies on the Euphrates between Mayadin and Al-Bukamal.", "/assets/111.jfif"),

            City.Create("hasakah-al-qamishli", "al-hasakah", "Qamishli", "القامشلي", "Qamishli is one of the largest and most important cities in northeastern Syria.", "/assets/111.jfif"),
            City.Create("hasakah-ras-al-ain", "al-hasakah", "Ras al-Ain", "رأس العين", "Ras al-Ain is a border city on the Syrian-Turkish frontier.", "/assets/22.jfif"),
            City.Create("hasakah-amuda", "al-hasakah", "Amuda", "عامودا", "Amuda is a city northwest of Qamishli.", "/assets/33.jfif"),
            City.Create("hasakah-al-darbasiyah", "al-hasakah", "Al-Darbasiyah", "الدرباسية", "Al-Darbasiyah is a border town north of Hasakah.", "/assets/111.jfif"),
            City.Create("hasakah-al-malikiyah", "al-hasakah", "Al-Malikiyah", "المالكية", "Al-Malikiyah lies in the far northeast near the Iraqi and Turkish borders.", "/assets/22.jfif"),
            City.Create("hasakah-al-shaddadi", "al-hasakah", "Al-Shaddadi", "الشدادي", "Al-Shaddadi is a city south of Hasakah toward the steppe.", "/assets/33.jfif"),

            City.Create("daraa-busra-al-sham", "daraa", "Busra al-Sham", "بصرى الشام", "Busra al-Sham is a historic city with important Roman and Byzantine heritage.", "/assets/111.jfif"),
            City.Create("daraa-alsnmin", "daraa", "Al-Sanamin", "الصنمين", "Al-Sanamin is a northern city in Daraa province.", "/assets/22.jfif"),
            City.Create("daraa-nawa", "daraa", "Nawa", "نوى", "Nawa is a major city in the western part of Daraa province.", "/assets/33.jfif"),
            City.Create("daraa-jassem", "daraa", "Jassem", "جاسم", "Jassem is a city in the northwest of the province.", "/assets/111.jfif"),
            City.Create("daraa-tafas", "daraa", "Tafas", "طفس", "Tafas is a western city in Daraa province.", "/assets/22.jfif"),
            City.Create("daraa-al-harak", "daraa", "Al-Harak", "الحراك", "Al-Harak lies east of Daraa and is a notable settlement in the region.", "/assets/33.jfif"),
            City.Create("daraa-inkhel", "daraa", "Inkhil", "إنخل", "Inkhil is a northern city in Daraa province.", "/assets/111.jfif"),

            City.Create("as-suwayda-shahba", "as-suwayda", "Shahba", "شهبا", "Shahba is a historic city north of As-Suwayda with Roman heritage.", "/assets/111.jfif"),
            City.Create("as-suwayda-salkhad", "as-suwayda", "Salkhad", "صلخد", "Salkhad is a southern city known for its castle and local heritage.", "/assets/22.jfif"),
            City.Create("as-suwayda-al-qurya", "as-suwayda", "Al-Qurya", "القريا", "Al-Qurya is a southwestern town of significant local historical value.", "/assets/33.jfif"),
            City.Create("as-suwayda-arman", "as-suwayda", "Arman", "عرمان", "Arman is a known town in the As-Suwayda countryside.", "/assets/111.jfif"),

            City.Create("quneitra-khan-arnabah", "quneitra", "Khan Arnabah", "خان أرنبة", "Khan Arnabah is an important population center in the Syrian-controlled part of Quneitra.", "/assets/111.jfif"),
            City.Create("quneitra-jabata-al-khashab", "quneitra", "Jabata al-Khashab", "جباتا الخشب", "Jabata al-Khashab is a town in the northern Quneitra countryside.", "/assets/22.jfif"),
            City.Create("quneitra-al-hadhr", "quneitra", "Al-Hadhr", "الحضر", "Al-Hadhr is a village located north of Quneitra near the mountain slopes.", "/assets/33.jfif")
        };

        var seedPlaces = new List<Place>
        {
            Place.Create("damascus-umayyad-mosque", "damascus", "damascus-city", "Umayyad Mosque", "الجامع الأموي", "One of the largest and oldest mosques in the Islamic world.", "historical"),
            Place.Create("damascus-citadel", "damascus", "damascus-city", "Damascus Citadel", "قلعة دمشق", "A large medieval fortified palace and landmark.", "historical"),
            Place.Create("damascus-azm-palace", "damascus", "damascus-city", "Azm Palace", "قصر العظم", "An 18th-century Ottoman palace with exquisite architecture.", "cultural"),
            Place.Create("aleppo-citadel", "aleppo", "aleppo-city", "Citadel of Aleppo", "قلعة حلب", "One of the oldest and largest castles in the world.", "historical"),
            Place.Create("aleppo-covered-souks", "aleppo", "aleppo-city", "Ancient Covered Souks", "أسواق حلب القديمة", "The largest covered historic market in the region.", "cultural"),
            Place.Create("homs-krak-des-chevaliers", "homs", "homs-city", "Krak des Chevaliers", "قلعة الحصن", "Perhaps the finest example of a Crusader castle.", "historical"),
            Place.Create("latakia-ugarit", "latakia", "latakia-city", "Ugarit Archaeological Site", "أوغاريت", "Ancient Bronze Age port city with major discoveries.", "archaeological"),
            Place.Create("latakia-saladin-castle", "latakia", "latakia-city", "Saladin Castle", "قلعة صلاح الدين", "A spectacular fortress perched on a mountain ridge.", "historical"),
            Place.Create("daraa-bosra-theater", "daraa", "daraa-city", "Bosra Roman Theater", "المسرح الروماني في بصرى", "The best-preserved Roman theater in Syria.", "archaeological"),
            Place.Create("hama-norias", "hama", "hama-city", "Norias of Hama", "نواعير حماة", "Giant wooden water wheels and riverfront heritage.", "cultural"),
            Place.Create("rif-dimashq-maalula", "rif-dimashq", null, "Maalula", "معلولا", "An ancient village with remarkable Aramaic heritage.", "cultural"),
            Place.Create("deir-ez-zor-dura-europos", "deir-ez-zor", "deir-ez-zor-city", "Dura-Europos", "دورا أوروبوس", "An ancient Hellenistic city with extraordinary ruins.", "archaeological"),
            Place.Create("as-suwayda-shahba", "as-suwayda", "suwayda-city", "Shahba", "شهبا", "A notable historical site of local and Roman heritage.", "archaeological"),
            Place.Create("idlib-dead-cities", "idlib", "idlib-city", "Dead Cities", "المدن الميتة", "A remarkable collection of ancient settlements and ruins.", "archaeological")
        };

        modelBuilder.Entity<Region>().HasData(seedRegions);
        modelBuilder.Entity<City>().HasData(seedCities);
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
