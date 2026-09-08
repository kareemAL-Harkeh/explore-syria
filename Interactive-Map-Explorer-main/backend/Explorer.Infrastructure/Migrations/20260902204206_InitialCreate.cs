using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Explorer.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AspNetRoles",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    NormalizedName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUsers",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    FullName = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    DateOfBirth = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Address = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: false),
                    UserRole = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UserName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    NormalizedUserName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    Email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    NormalizedEmail = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    EmailConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                    PasswordHash = table.Column<string>(type: "text", nullable: true),
                    SecurityStamp = table.Column<string>(type: "text", nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "text", nullable: true),
                    PhoneNumber = table.Column<string>(type: "text", nullable: true),
                    PhoneNumberConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                    TwoFactorEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    LockoutEnd = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    LockoutEnabled = table.Column<bool>(type: "boolean", nullable: false),
                    AccessFailedCount = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUsers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Regions",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    NameArabic = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    Highlights = table.Column<string[]>(type: "text[]", nullable: false),
                    ImageUrl = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Regions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetRoleClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoleId = table.Column<string>(type: "text", nullable: false),
                    ClaimType = table.Column<string>(type: "text", nullable: true),
                    ClaimValue = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoleClaims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetRoleClaims_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ClaimType = table.Column<string>(type: "text", nullable: true),
                    ClaimValue = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserClaims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetUserClaims_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserLogins",
                columns: table => new
                {
                    LoginProvider = table.Column<string>(type: "text", nullable: false),
                    ProviderKey = table.Column<string>(type: "text", nullable: false),
                    ProviderDisplayName = table.Column<string>(type: "text", nullable: true),
                    UserId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserLogins", x => new { x.LoginProvider, x.ProviderKey });
                    table.ForeignKey(
                        name: "FK_AspNetUserLogins_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserRoles",
                columns: table => new
                {
                    UserId = table.Column<string>(type: "text", nullable: false),
                    RoleId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserRoles", x => new { x.UserId, x.RoleId });
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserTokens",
                columns: table => new
                {
                    UserId = table.Column<string>(type: "text", nullable: false),
                    LoginProvider = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Value = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserTokens", x => new { x.UserId, x.LoginProvider, x.Name });
                    table.ForeignKey(
                        name: "FK_AspNetUserTokens_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Cities",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    RegionId = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    NameArabic = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    ImageUrl = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Cities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Cities_Regions_RegionId",
                        column: x => x.RegionId,
                        principalTable: "Regions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Posts",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Content = table.Column<string>(type: "text", nullable: false),
                    ImageUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    AuthorId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    AuthorName = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    RegionId = table.Column<string>(type: "text", nullable: true),
                    Category = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Posts", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Posts_Regions_RegionId",
                        column: x => x.RegionId,
                        principalTable: "Regions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "Places",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    CityId = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    NameArabic = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: false),
                    ImageUrl = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Places", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Places_Cities_CityId",
                        column: x => x.CityId,
                        principalTable: "Cities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Comments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PostId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    UserName = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    Text = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Comments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Comments_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PostLikes",
                columns: table => new
                {
                    PostId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    LikedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PostLikes", x => new { x.PostId, x.UserId });
                    table.ForeignKey(
                        name: "FK_PostLikes_Posts_PostId",
                        column: x => x.PostId,
                        principalTable: "Posts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "roles-admin-guid-001", "f622fb39-fd6e-48cc-b89a-bbbb52ad8b85", "Admin", "ADMIN" },
                    { "roles-influencer-guid-003", "7f396dce-d716-4f96-9fc7-7277bf551dce", "Influencer", "INFLUENCER" },
                    { "roles-user-guid-002", "5934747d-46b1-43a8-81e8-2f2eaeda315d", "User", "USER" }
                });

            migrationBuilder.InsertData(
                table: "AspNetUsers",
                columns: new[] { "Id", "AccessFailedCount", "Address", "ConcurrencyStamp", "CreatedAt", "DateOfBirth", "Email", "EmailConfirmed", "FullName", "LockoutEnabled", "LockoutEnd", "NormalizedEmail", "NormalizedUserName", "PasswordHash", "PhoneNumber", "PhoneNumberConfirmed", "SecurityStamp", "TwoFactorEnabled", "UserName", "UserRole" },
                values: new object[,]
                {
                    { "user-admin-001", 0, "Damascus Head Office", "STATIC-CONCURRENCY-FOR-ADMIN-USER-001", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(1995, 5, 15, 0, 0, 0, 0, DateTimeKind.Utc), "admin@interactive-map.local", true, "System Administrator", false, null, "ADMIN@INTERACTIVE-MAP.LOCAL", "ADMIN@INTERACTIVE-MAP.LOCAL", "AQAAAAIAAYagAAAAELuvQDGH4tqeR0LFRU1aermZZkUqopeCUW0SDB3eUTykeiG6I7pVnC81saaAN1+Z5A==", null, false, "STATIC-STAMP-FOR-ADMIN-USER-001", false, "admin@interactive-map.local", "Admin" },
                    { "user-influencer-003", 0, "Latakia, Syria", "STATIC-CONCURRENCY-FOR-INFLUENCER-USER-003", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(1998, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "traveler.syria@influencers.local", true, "Syrian Explorer Influencer", false, null, "TRAVELER.SYRIA@INFLUENCERS.LOCAL", "TRAVELER.SYRIA@INFLUENCERS.LOCAL", "AQAAAAIAAYagAAAAEIxUZyA0Mm7cGxUVIcZ4xxT7MSEQ0podGdcRjNacYeVMNBA/nH53iGv6YP9CSvXobg==", null, false, "STATIC-STAMP-FOR-INFLUENCER-USER-003", false, "traveler.syria@influencers.local", "Influencer" },
                    { "user-standard-002", 0, "Aleppo, Syria", "STATIC-CONCURRENCY-FOR-STANDARD-USER-002", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2001, 8, 20, 0, 0, 0, 0, DateTimeKind.Utc), "kareem@explorer.local", true, "Kareem Firas", false, null, "KAREEM@EXPLORER.LOCAL", "KAREEM@EXPLORER.LOCAL", "AQAAAAIAAYagAAAAEH0JC18OZVOmGUdWejhxMvA4u8Dnn3Iut6jA8sQnGhHqGkXfZJf5D0NuoR7kWKPDSw==", null, false, "STATIC-STAMP-FOR-STANDARD-USER-002", false, "kareem@explorer.local", "User" }
                });

            migrationBuilder.InsertData(
                table: "Regions",
                columns: new[] { "Id", "Description", "Highlights", "ImageUrl", "Name", "NameArabic" },
                values: new object[,]
                {
                    { "al-hasakah", "The northeastern region of Syria...", new[] { "Tell Brak" }, null, "Al-Hasakah", "الحسكة" },
                    { "aleppo", "Ancient Aleppo, with its magnificent citadel...", new[] { "Aleppo Citadel", "Ancient Souks" }, null, "Aleppo", "حلب" },
                    { "ar-raqqah", "Once the summer capital of the Abbasid Caliphate...", new[] { "Abbasid Palace Ruins" }, null, "Ar-Raqqah", "الرقة" },
                    { "as-suwayda", "Home to the ancient Nabataean city...", new[] { "Shahba" }, null, "As-Suwayda", "السويداء" },
                    { "damascus", "One of the oldest continuously inhabited cities...", new[] { "Umayyad Mosque", "Old City Souks" }, null, "Damascus", "دمشق" },
                    { "daraa", "Southern Syria's gateway to the ancient Roman province...", new[] { "Bosra Roman Theater" }, null, "Daraa", "درعا" },
                    { "deir-ez-zor", "Gateway to the ancient sites of the Euphrates Valley...", new[] { "Dura-Europos" }, null, "Deir ez-Zor", "دير الزور" },
                    { "hama", "Famous for its ancient wooden norias...", new[] { "Historic Norias" }, null, "Hama", "حماة" },
                    { "homs", "Located at the heart of Syria...", new[] { "Krak des Chevalier" }, null, "Homs", "حمص" },
                    { "idlib", "The Idlib region contains some of Syria's most remarkable ancient sites...", new[] { "Dead Cities" }, null, "Idlib", "إدلب" },
                    { "latakia", "Syria's principal port city...", new[] { "Ugarit Ruins" }, null, "Latakia", "اللاذقية" },
                    { "quneitra", "Located in the scenic Golan Heights region...", new[] { "Golan Heights Views" }, null, "Quneitra", "القنيطرة" },
                    { "rif-dimashq", "The countryside surrounding Damascus...", new[] { "Maalula" }, null, "Rif Dimashq", "ريف دمشق" },
                    { "tartus", "A historic coastal city...", new[] { "Arwad Island" }, null, "Tartus", "طرطوس" }
                });

            migrationBuilder.InsertData(
                table: "AspNetUserRoles",
                columns: new[] { "RoleId", "UserId" },
                values: new object[,]
                {
                    { "roles-admin-guid-001", "user-admin-001" },
                    { "roles-influencer-guid-003", "user-influencer-003" },
                    { "roles-user-guid-002", "user-standard-002" }
                });

            migrationBuilder.InsertData(
                table: "Cities",
                columns: new[] { "Id", "Description", "ImageUrl", "Name", "NameArabic", "RegionId" },
                values: new object[,]
                {
                    { "aleppo-afrin", "Famous for olive groves and Lake Midanki.", "/assets/afrin.jpg", "Afrin", "عفرين", "aleppo" },
                    { "aleppo-azaz", "A northern district featuring scenic summer resorts.", "/assets/azaz.jpg", "Azaz / Kafr Janneh", "أعزاز / كفرجنة", "aleppo" },
                    { "aleppo-city", "Aleppo is a major historic city known for its citadel and ancient souks.", "/assets/aleppo.jpg", "Aleppo", "حلب", "aleppo" },
                    { "aleppo-darat-izza", "Hosts the monumental St. Simeon Monastery.", "/assets/simeon.jpg", "Darat Izza / Mt. Simeon", "دارة عزة / جبل سمعان", "aleppo" },
                    { "as-suwayda-al-qurya", "Hometown of Sultan Pasha al-Atrash with a national monument.", "/assets/qurya.jpg", "Al-Qurya", "القريّا", "as-suwayda" },
                    { "as-suwayda-qanawat", "Decapolis city with Roman temples and ruins amidst oak forests.", "/assets/qanawat.jpg", "Qanawat", "قنوات", "as-suwayda" },
                    { "as-suwayda-salkhad", "Southern town known for its Ayyubid basalt castle.", "/assets/salkhad.jpg", "Salkhad", "صلخد", "as-suwayda" },
                    { "as-suwayda-shahba", "Ancient Philippopolis, rich with Roman mosaics and theater.", "/assets/shahba.jpg", "Shahba", "شهبا", "as-suwayda" },
                    { "damascus-city", "Damascus is the capital and one of the oldest continuously inhabited cities in the world.", "/assets/damascus.jpg", "Damascus", "دمشق", "damascus" },
                    { "daraa-busra-al-sham", "UNESCO site famous for its black basalt Roman theater.", "/assets/busra.jpg", "Busra al-Sham", "بصرى الشام", "daraa" },
                    { "daraa-city", "Daraa is a southern Syrian city with a strategic and historical role.", "/assets/daraa.jpg", "Daraa", "درعا", "daraa" },
                    { "daraa-izra", "Home to St. George Church, one of the oldest active churches.", "/assets/izra.jpg", "Izra", "إزرع", "daraa" },
                    { "daraa-muzeirib", "Known for its freshwater lake and scenic surroundings.", "/assets/muzeirib.jpg", "Muzeirib", "المزيريب", "daraa" },
                    { "daraa-tell-shehab", "Famous for its natural waterfalls and ancient watermills.", "/assets/shehab.jpg", "Tell Shehab", "تل شهاب", "daraa" },
                    { "deir-ez-zor-al-bukamal", "Euphrates border district hosting Mari and Dura-Europos.", "/assets/bukamal.jpg", "Al-Bukamal", "البوكمال", "deir-ez-zor" },
                    { "deir-ez-zor-al-mayadin", "Host to the historical Rahba Castle.", "/assets/mayadin.jpg", "Al-Mayadin", "الميادين", "deir-ez-zor" },
                    { "deir-ez-zor-city", "Deir ez-Zor is a major Euphrates city with a long trading and cultural heritage.", "/assets/deir-ez-zor.jpg", "Deir ez-Zor", "دير الزور", "deir-ez-zor" },
                    { "hama-al-ghab", "Area hosting the ancient ruins of Apamea.", "/assets/apamea.jpg", "Al-Ghab / Qalaat al-Madiq", "الغاب / قلعة المضيق", "hama" },
                    { "hama-al-hamraa", "Located in the eastern desert, hosting Qasr Ibn Wardan.", "/assets/hamraa.jpg", "Al-Hamraa", "الحمراء", "hama" },
                    { "hama-city", "Hama is famous for its historic norias and riverfront monuments.", "/assets/hama.jpg", "Hama", "حماة", "hama" },
                    { "hama-masyaf", "A mountain city renowned for its Ismailite fortress.", "/assets/masyaf.jpg", "Masyaf", "مصياف", "hama" },
                    { "hama-taybat-al-imam", "Home to the largest intact Byzantine floor mosaic in the world.", "/assets/tayba.jpg", "Taybat al-Imam", "طيبة الإمام", "hama" },
                    { "hama-wadi-al-uyoun", "A mountain resort town famous for its numerous freshwater springs.", "/assets/wadi_uyoun.jpg", "Wadi al-Uyoun", "وادي العيون", "hama" },
                    { "hasakah-al-malikiyah", "Located in the far northeast near the Ain Diwar Roman bridge.", "/assets/malikiyah.jpg", "Al-Malikiyah", "المالكية", "al-hasakah" },
                    { "hasakah-amuda", "Host to ancient Hurrian sites like Tell Mozan.", "/assets/amuda.jpg", "Amuda", "عامودا", "al-hasakah" },
                    { "hasakah-city", "Hasakah is a northeastern city with strong Mesopotamian and local heritage.", "/assets/hasakah.jpg", "Hasakah", "الحسكة", "al-hasakah" },
                    { "hasakah-ras-al-ain", "Border town famous for ancient Tell Halaf and natural springs.", "/assets/ras_ain.jpg", "Ras al-Ain", "رأس العين", "al-hasakah" },
                    { "homs-city", "Homs is a central Syrian city with an important strategic and cultural heritage.", "/assets/homs.jpg", "Homs", "حمص", "homs" },
                    { "homs-palmyra", "The famous ancient oasis and archaeological jewel in the desert.", "/assets/palmyra.jpg", "Palmyra", "تدمر", "homs" },
                    { "homs-talkalakh", "Home to Krak des Chevaliers and Wadi al-Nasara.", "/assets/talkalakh.jpg", "Talkalakh / Krak", "تلكلخ / الحصن", "homs" },
                    { "idlib-ariha", "A scenic town at the foot of Mount Arba'in, famous for cherry orchards.", "/assets/ariha.jpg", "Ariha", "أريحا", "idlib" },
                    { "idlib-city", "Idlib is a northwest Syrian city with strong historical and rural significance.", "/assets/idlib.jpg", "Idlib", "إدلب", "idlib" },
                    { "idlib-harem", "Known for its historical castle and fresh water springs.", "/assets/harem.jpg", "Harem", "حارم", "idlib" },
                    { "idlib-jabal-al-zawiya", "A mountain region hosting the ancient Dead Cities like Al-Bara.", "/assets/zawiya.jpg", "Jabal al-Zawiya", "جبل الزاوية", "idlib" },
                    { "idlib-saraqib", "A strategic town near the ancient kingdom of Ebla.", "/assets/saraqib.jpg", "Saraqib", "سراقب", "idlib" },
                    { "latakia-al-haffa", "A mountain town east of Latakia near Saladin's castle.", "/assets/haffa.jpg", "Al-Haffa", "الحفة", "latakia" },
                    { "latakia-city", "Latakia is the main Syrian coastal city and the province's commercial hub.", "/assets/latakia.jpg", "Latakia", "اللاذقية", "latakia" },
                    { "latakia-jableh", "A coastal city south of Latakia with a rich maritime and Roman history.", "/assets/jableh.jpg", "Jableh", "جبلة", "latakia" },
                    { "latakia-kessab", "A highland town famous for its pine forests and mountain views.", "/assets/kessab.jpg", "Kessab", "كسب", "latakia" },
                    { "latakia-mashqita", "Famous for its seven lakes and beautiful forest scenery.", "/assets/mashqita.jpg", "Mashqita", "مشقيتا", "latakia" },
                    { "latakia-ras-al-basit", "A coastal area with black sand beaches and scenic views.", "/assets/basit.jpg", "Ras al-Basit", "رأس البسيط", "latakia" },
                    { "latakia-ras-shamra", "Historic area hosting the ancient kingdom of Ugarit.", "/assets/latakia.jpg", "Ras Shamra", "رأس شمرا", "latakia" },
                    { "latakia-salnfa", "A scenic mountain town known for its cool climate and nature.", "/assets/salnfa.jpg", "Salnfa", "صلنفة", "latakia" },
                    { "quneitra-banyas", "Features Nimrod Fortress and the Banyas waterfalls.", "/assets/banyas_golan.jpg", "Banias Golan", "بانياس الجولان", "quneitra" },
                    { "quneitra-city", "Quneitra is a frontier city in the Golan region with exceptional scenery.", "/assets/quneitra.jpg", "Quneitra", "القنيطرة", "quneitra" },
                    { "quneitra-khan-arnabah", "Key administrative town with freshwater springs.", "/assets/khan_arnabah.jpg", "Khan Arnabah / Al-Fawwar", "خان أرنبة / الفوار", "quneitra" },
                    { "raqqa-al-tabqa", "Home to the Euphrates Dam and Qal'at Ja'bar island castle.", "/assets/tabqa.jpg", "Al-Tabqa", "الطبقة", "ar-raqqah" },
                    { "raqqa-city", "Raqqa is an ancient Euphrates city with deep historical layers.", "/assets/raqqa.jpg", "Raqqa", "الرقة", "ar-raqqah" },
                    { "raqqa-rasafa", "Ancient desert city also known as Sergiopolis.", "/assets/rasafa.jpg", "Resafa", "الرصافة", "ar-raqqah" },
                    { "rif-dimashq-bloudan", "Premier mountain resort towns known for fresh air and snow.", "/assets/bloudan.jpg", "Bloudan & Zabadani", "بلودان والزبداني", "rif-dimashq" },
                    { "rif-dimashq-maalula", "Historic mountain village where Western Aramaic is still spoken.", "/assets/maalula.jpg", "Maalula", "معلولة", "rif-dimashq" },
                    { "rif-dimashq-saidnaya", "A major Christian pilgrimage site in the Qalamoun mountains.", "/assets/saidnaya.jpg", "Saidnaya", "صيدنايا", "rif-dimashq" },
                    { "rif-dimashq-sayyida-zeinab", "A major religious shrine town south of Damascus.", "/assets/zeinab.jpg", "Sayyida Zeinab", "السيدة زينب", "rif-dimashq" },
                    { "rif-dimashq-wadi-barada", "Valley surrounding the Barada river and Ain al-Fijah spring.", "/assets/barada.jpg", "Wadi Barada", "وادي بردى", "rif-dimashq" },
                    { "suwayda-city", "As-Suwayda is a mountain city known for its heritage and local identity.", "/assets/suwayda.jpg", "As-Suwayda", "السويداء", "as-suwayda" },
                    { "tartus-al-qadmus", "A historic mountainous town in the Tartus countryside.", "/assets/qadmus.jpg", "Al-Qadmus", "القدموس", "tartus" },
                    { "tartus-arwad", "The only inhabited island on the Syrian coast.", "/assets/arwad.jpg", "Arwad Island", "جزيرة أرواد", "tartus" },
                    { "tartus-baniyas", "A coastal city north of Tartus overlooked by Marqab Castle.", "/assets/baniyas.jpg", "Baniyas", "بانياس", "tartus" },
                    { "tartus-city", "Tartus is a historic coastal city and an important harbor on the Mediterranean.", "/assets/tartus.jpg", "Tartus", "طرطوس", "tartus" },
                    { "tartus-dreikish", "Famous for its mineral water springs and lush nature.", "/assets/dreikish.jpg", "Dreikish", "الدريكيش", "tartus" },
                    { "tartus-mishta-al-halo", "A popular mountain resort town in the Tartus countryside.", "/assets/mishta.jpg", "Mishta al-Halo", "مشتى الحلو", "tartus" },
                    { "tartus-safita", "A mountainous city noted for its White Tower fortress.", "/assets/safita.jpg", "Safita", "صافيتا", "tartus" }
                });

            migrationBuilder.InsertData(
                table: "Posts",
                columns: new[] { "Id", "AuthorId", "AuthorName", "Category", "Content", "CreatedAt", "ImageUrl", "RegionId", "Title" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-000000000001"), "user-influencer-003", "Syrian Explorer Influencer", "تاريخية", "الجامع الأموي، الشوارع المرصوفة بالحصى، ورائحة الياسمين الدمشقي التي تفوح من بيوتها الأثرية. جولة لا تُنسى في أقدم عاصمة مأهولة في التاريخ.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "/umayyad.jpg", "damascus", "سحر دمشق القديمة وحاراتها التاريخية" },
                    { new Guid("00000000-0000-0000-0000-000000000002"), "user-admin-001", "System Administrator", "قلاع", "تعتبر قلعة حلب إحدى أقدم وأكبر القلاع في العالم. صمدت عبر العصور لتشهد على عظمة الحضارات التي مرت على هذه المدينة العريقة.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", "aleppo", "شموخ قلعة حلب التاريخية" }
                });

            migrationBuilder.InsertData(
                table: "Comments",
                columns: new[] { "Id", "CreatedAt", "PostId", "Text", "UserId", "UserName" },
                values: new object[] { new Guid("00000000-0000-0000-0000-100000000001"), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new Guid("00000000-0000-0000-0000-000000000001"), "مكان ساحر جداً، تصوير رائع كوتش!", "user-standard-002", "Kareem Firas" });

            migrationBuilder.InsertData(
                table: "Places",
                columns: new[] { "Id", "Category", "CityId", "Description", "ImageUrl", "Name", "NameArabic" },
                values: new object[,]
                {
                    { "aleppo-al-jdeideh", "cultural", "aleppo-city", "Historic Ottoman quarter with courtyard mansions like Beit Ghazaleh.", null, "Al-Jdeideh Quarter", "حي الجديدة والتراثيات" },
                    { "aleppo-citadel", "historical", "aleppo-city", "One of the oldest and largest castles worldwide, sitting atop a huge mound.", null, "Citadel of Aleppo", "قلعة حلب" },
                    { "aleppo-covered-souks", "cultural", "aleppo-city", "World's longest covered historic market network spanning 13 km.", null, "Ancient Covered Souks", "أسواق حلب القديمة" },
                    { "aleppo-cyrrhus", "archaeological", "aleppo-city", "Roman site featuring a well-preserved theater, bridges, and pyramid tomb.", null, "Cyrrhus (Nebi Houri)", "موقع نبي هوري" },
                    { "aleppo-kafr-janneh", "nature", "aleppo-azaz", "Scenic mountain resort area with restaurants near waterfalls and woods.", null, "Kafr Janneh Waterfalls", "شلالات كفرجنة" },
                    { "aleppo-midanki-lake", "nature", "aleppo-afrin", "Freshwater reservoir surrounded by olive groves, popular for recreation.", null, "Lake Midanki", "بحيرة ميدانكي" },
                    { "aleppo-st-simeon", "historical", "aleppo-darat-izza", "Byzantine basilica surrounding the pillar of St. Simeon Stylites.", null, "Church of St. Simeon Stylites", "دير القديس سمعان العمودي" },
                    { "as-suwayda-al-qurya-monument", "cultural", "as-suwayda-al-qurya", "National shrine and museum of Sultan Pasha al-Atrash.", null, "Al-Qurya Martyrs Monument", "صرح الشهداء (القريّا)" },
                    { "as-suwayda-ariqa-cave", "nature", "suwayda-city", "Natural volcanic lava tube cave system.", null, "Ariqa Lava Cave", "مغارة عريقة البازلتية" },
                    { "as-suwayda-dahr-al-jabal", "nature", "suwayda-city", "Highland plateau with apple orchards, dams, and mountain retreats.", null, "Dahr al-Jabal Heights", "ظهر الجبل" },
                    { "as-suwayda-qanawat-site", "archaeological", "as-suwayda-qanawat", "Decapolis city with Roman temples (Serai) nestled in oak trees.", null, "Qanawat (Canatha)", "موقع قنوات الأثري" },
                    { "as-suwayda-salkhad-castle", "historical", "as-suwayda-salkhad", "Ayyubid basalt fortress built on a volcanic hill.", null, "Salkhad Castle", "قلعة صلخد" },
                    { "as-suwayda-shahba-site", "archaeological", "as-suwayda-shahba", "Roman imperial town with theater, baths, and mosaic museum.", null, "Shahba (Philippopolis)", "موقع وآثار شهبا" },
                    { "damascus-al-hamidiyah", "cultural", "damascus-city", "Famous covered bazaar leading to the Roman Temple of Jupiter arches.", null, "Al-Hamidiyah Souk", "سوق الحميدية" },
                    { "damascus-azm-palace", "cultural", "damascus-city", "Pinnacle of Ottoman-Damascene residential architecture and folk museum.", null, "Azm Palace", "قصر العظم" },
                    { "damascus-citadel", "historical", "damascus-city", "Ayyubid-Mamluk medieval fortress at the corner of the Old City.", null, "Citadel of Damascus", "قلعة دمشق" },
                    { "damascus-mount-qasioun", "nature", "damascus-city", "Mountain overlooking Damascus offering iconic panoramic city views.", null, "Mount Qasioun Lookout", "جبل قاسيون" },
                    { "damascus-old-city", "cultural", "damascus-city", "UNESCO ancient city with stone alleys, courtyards, and Roman gates.", null, "Old Damascus & City Walls", "دمشق القديمة وأسوارها" },
                    { "damascus-st-ananias", "cultural", "damascus-city", "Underground ancient church linked to the conversion of St. Paul.", null, "Chapel of Saint Ananias", "كنيسة القديس حنانيا" },
                    { "damascus-tekkiye-sulaymaniyya", "cultural", "damascus-city", "Sinan-designed Ottoman complex housing a handicraft market.", null, "Tekkiye Sulaymaniyya", "التكية السليمانية" },
                    { "damascus-umayyad-mosque", "cultural", "damascus-city", "Masterpiece of Islamic architecture with golden mosaics and shrines.", null, "Umayyad Mosque", "الجامع الأموي الكبير" },
                    { "daraa-bosra-amphitheater", "archaeological", "daraa-busra-al-sham", "World's most complete black basalt Roman theater inside an Ayyubid citadel.", null, "Bosra Citadel & Roman Theater", "مسرح وقلعة بصرى الشام" },
                    { "daraa-izra-st-george", "cultural", "daraa-izra", "One of the oldest continuously operating churches in the world (515 AD).", null, "St. George Church Izra", "كنيسة مار جرجس بإزرع" },
                    { "daraa-muzeirib-lake", "nature", "daraa-muzeirib", "Freshwater lake surrounded by greenery and fishing boats.", null, "Muzeirib Lake", "بحيرة ومتنزه المزيريب" },
                    { "daraa-omari-mosque", "historical", "daraa-busra-al-sham", "Early Islamic mosque and Byzantine monk cell in basalt stone.", null, "Al-Omari Mosque & Bahira Monastery", "الجامع العمري ودير بحيرى" },
                    { "daraa-tell-shehab-falls", "nature", "daraa-tell-shehab", "Natural waterfall dropping into a green gorge with old watermills.", null, "Tell Shehab Waterfalls", "شلالات وتل شهاب" },
                    { "daraa-yarmouk-valley", "nature", "daraa-city", "Lush gorges with green hills, olive trees, and banana groves.", null, "Yarmouk Basin Valley", "وادي اليرموك" },
                    { "deir-ez-zor-dura-europos", "archaeological", "deir-ez-zor-al-bukamal", "The 'Pompeii of the East', ancient city with early church and synagogue frescoes.", null, "Dura-Europos", "دورا أوروبوس" },
                    { "deir-ez-zor-hanging-bridge", "cultural", "deir-ez-zor-city", "Iconic pedestrian bridge built in 1927 over the Euphrates River.", null, "Suspension Bridge", "الجسر المعلق" },
                    { "deir-ez-zor-hawijat-sakr", "nature", "deir-ez-zor-city", "Lush island in the middle of the Euphrates with riverfront parks.", null, "Hawijat Sakr River Island", "حويجة صكر والجزر النهرية" },
                    { "deir-ez-zor-mari", "archaeological", "deir-ez-zor-al-bukamal", "Bronze Age superpower famous for Zimri-Lim's palace and tablet archives.", null, "Mari (Tell Hariri)", "مملكة ماري (تل الحريري)" },
                    { "deir-ez-zor-rahba-castle", "historical", "deir-ez-zor-al-mayadin", "Islamic fortress atop a hill overlooking the Euphrates valley.", null, "Rahba Castle", "قلعة الرحبة" },
                    { "hama-apamea", "archaeological", "hama-al-ghab", "Greco-Roman city featuring a 2km long main street with spiral columns.", null, "Apamea Colonnade", "آثار وأعمدة أفاميا" },
                    { "hama-azm-palace", "cultural", "hama-city", "Ottoman architectural masterpiece with marble halls and fountains.", null, "Azm Palace of Hama", "قصر العظم بحماة" },
                    { "hama-masyaf-castle", "historical", "hama-masyaf", "Mountain fortress famous as the historic headquarters of the Ismailis.", null, "Masyaf Castle", "قلعة مصياف" },
                    { "hama-norias", "cultural", "hama-city", "World's largest historic wooden water wheels along the Orontes river.", null, "Norias of Hama", "نواعير حماة" },
                    { "hama-qasr-ibn-wardan", "archaeological", "hama-al-hamraa", "6th-century Byzantine complex built of black basalt and red brick.", null, "Qasr Ibn Wardan", "قصر ابن وردان" },
                    { "hama-taybat-mosaic", "cultural", "hama-taybat-al-imam", "Largest intact Byzantine floor mosaic in the world from the 5th century.", null, "Taybat al-Imam Mosaic", "لوحة فسيفساء طيبة الإمام" },
                    { "hama-wadi-al-uyoun", "nature", "hama-wadi-al-uyoun", "Mountain valley town featuring dozens of waterfalls and natural springs.", null, "Wadi al-Uyoun", "وادي العيون" },
                    { "hasakah-ain-diwar-bridge", "historical", "hasakah-al-malikiyah", "Basalt Roman bridge near the Tigris carved with zodiac symbols.", null, "Ain Diwar Roman Bridge", "جسر عين ديوار البازلتي" },
                    { "hasakah-jabal-abd-al-aziz", "nature", "hasakah-city", "Mountainous nature reserve covered with wild pistachio trees.", null, "Jabal Abd al-Aziz Nature Reserve", "محمية جبل عبد العزيز" },
                    { "hasakah-ras-al-ain-springs", "nature", "hasakah-ras-al-ain", "Cluster of natural hot and sulfur springs, historical source of Khabur River.", null, "Ras al-Ain Mineral Springs", "ينابيع رأس العين" },
                    { "hasakah-tell-brak", "archaeological", "hasakah-city", "Early Mesopotamian city where thousands of alabaster 'eye idols' were found.", null, "Tell Brak (Eye Temple)", "تل براك (معبد العيون)" },
                    { "hasakah-tell-halaf", "archaeological", "hasakah-ras-al-ain", "Ancient site giving its name to Halaf culture, famous for basalt statues.", null, "Tell Halaf (Guzana)", "تل حلف" },
                    { "hasakah-tell-mozan", "archaeological", "hasakah-amuda", "Capital of the ancient Hurrians with royal palace and stone staircases.", null, "Tell Mozan (Urkesh)", "تل موزان (أوركيش)" },
                    { "homs-fakhr-al-din-castle", "historical", "homs-palmyra", "13th-century hilltop castle with views of Palmyra oasis.", null, "Fakhr-al-Din al-Ma'ni Castle", "قلعة فخر الدين المعني" },
                    { "homs-khalid-mosque", "cultural", "homs-city", "Ottoman-style grand mosque built with ablaq black-and-white stone.", null, "Khalid ibn al-Walid Mosque", "جامع خالد بن الوليد" },
                    { "homs-krak-des-chevaliers", "historical", "homs-talkalakh", "The world's premier preserved Crusader castle and UNESCO site.", null, "Krak des Chevaliers", "قلعة الحصن" },
                    { "homs-palmyra-ruins", "archaeological", "homs-palmyra", "UNESCO oasis city featuring the Colonnade, Theater, Tombs, and Bel Temple.", null, "Ancient Palmyra Ruins", "مدينة وآثار تدمر" },
                    { "homs-st-george-monastery", "cultural", "homs-talkalakh", "6th-century monastery in Wadi al-Nasara holding rare icons.", null, "St. George Monastery Al-Humayra", "دير مار جرجس الحميراء" },
                    { "homs-um-al-zennar", "cultural", "homs-city", "1st-century church holding the venerated Holy Belt of the Virgin Mary.", null, "Church of Saint Mary of the Holy Belt", "كنيسة أم زنار" },
                    { "homs-wadi-al-nasara", "nature", "homs-talkalakh", "Scenic mountain resort valley including Marmarita and Al-Nasirah.", null, "Wadi al-Nasara (Valley of Christians)", "وادي النضارة (وادي النصارى)" },
                    { "idlib-al-bara", "archaeological", "idlib-jabal-al-zawiya", "Largest Dead City in Idlib with stone houses, presses, and pyramid tombs.", null, "Al-Bara Dead City", "البارة" },
                    { "idlib-ebla-site", "archaeological", "idlib-saraqib", "Capital of Ebla kingdom where thousands of cuneiform tablets were found.", null, "Ebla (Tell Mardikh)", "موقع إيبلا (تل مرديخ)" },
                    { "idlib-harem-castle", "historical", "idlib-harem", "Historic castle built on a hilltop overlooking orchards and border plains.", null, "Harem Castle", "قلعة حارم" },
                    { "idlib-harem-springs", "nature", "idlib-harem", "Freshwater natural springs surrounded by greenery and dining areas.", null, "Harem Springs", "عيون وحمامات حارم" },
                    { "idlib-jabal-arbain", "nature", "idlib-ariha", "Resort town at the foot of Mt. Arba'in, surrounded by cherry groves.", null, "Ariha & Mt. Arba'in", "أريحا وجبل الأربعين" },
                    { "idlib-qalb-lozeh", "archaeological", "idlib-city", "5th-century Syrian Byzantine church, prototype for Romanesque architecture.", null, "Qalb Lozeh Church", "كنيسة قلب لوزة" },
                    { "latakia-jableh-amphitheater", "historical", "latakia-jableh", "One of the best-preserved Roman amphitheaters on the Syrian coast.", null, "Roman Theater of Jableh", "المسرح الروماني بجبلة" },
                    { "latakia-kessab-town", "nature", "latakia-kessab", "Border town combining pine forest slopes with Mediterranean views.", null, "Kessab Town", "كسب" },
                    { "latakia-mashqita-lakes", "nature", "latakia-mashqita", "Stunning lakes and pine islets surrounding the October 16th Dam.", null, "Mashqita Seven Lakes", "مشقيتا والبحيرات السبع" },
                    { "latakia-ras-al-basit", "nature", "latakia-ras-al-basit", "Scenic coastal bay with calm waters suitable for swimming and diving.", null, "Ras al-Basit Cape", "رأس البسيط" },
                    { "latakia-saladin-castle", "historical", "latakia-al-haffa", "UNESCO-listed mountain fortress surrounded by deep ravines.", null, "Citadel of Saladin", "قلعة صلاح الدين الأيوبي" },
                    { "latakia-salnfa-resort", "nature", "latakia-salnfa", "Famous mountain resort with cool weather and views over Mt. Nabi Yunis.", null, "Salnfa Resort", "صلنفة" },
                    { "latakia-ugarit", "archaeological", "latakia-ras-shamra", "Cradle of the first alphabet in history and site of the Royal Palace.", null, "Ugarit (Tell Ras Shamra)", "تل رأس شمرا (أوغاريت)" },
                    { "latakia-wadi-qandil", "nature", "latakia-city", "Open beach with dark sand nestled between mountains and sea.", null, "Wadi Qandil Beach", "وادي قنديل" },
                    { "quneitra-banyas-waterfalls", "nature", "quneitra-banyas", "Natural spring emerging from a mountain cave into lush waterfalls.", null, "Banias Springs & Waterfalls", "نبع وشلالات بانيas" },
                    { "quneitra-birket-ram", "nature", "quneitra-city", "Natural circular crater lake surrounded by apple and cherry orchards.", null, "Birket Ram (Lake Ram)", "بحيرة مسعدة (بركة رام)" },
                    { "quneitra-fawwar-spring", "nature", "quneitra-khan-arnabah", "Abundant freshwater spring forms a large pond lined with parks.", null, "Ras Nabaa al-Fawwar", "بركة رأس نبع الفوار" },
                    { "quneitra-mount-hermon", "nature", "quneitra-city", "Highest peak in Syria, snow-capped and ideal for mountain scenery.", null, "Mount Hermon (Jabal al-Sheikh)", "جبل الشيخ (حرمون)" },
                    { "quneitra-nimrod-fortress", "historical", "quneitra-banyas", "Massive Ayyubid-Mamluk castle overlooking the Hula valley.", null, "Nimrod Fortress (Subayba)", "قلعة الصبيبة (نمرود)" },
                    { "quneitra-old-town", "historical", "quneitra-city", "Liberated regional capital housing the old Saraya and hospital.", null, "Liberated Quneitra City", "مدينة القنيطرة المحررة" },
                    { "raqqa-great-mosque", "historical", "raqqa-city", "8th-century Abbasid mosque featuring a iconic round brick minaret.", null, "Great Mosque of Raqqa", "الجامع العتيق" },
                    { "raqqa-lake-assad", "nature", "raqqa-al-tabqa", "Syria's largest reservoir lake, great for boat trips and fishing.", null, "Lake Assad & Tabqa Dam", "بحيرة الأسد وسد الفرات" },
                    { "raqqa-qalat-jaabar", "historical", "raqqa-al-tabqa", "Castle turned island fortress in Lake Assad opposite Tabqa Dam.", null, "Qal'at Ja'bar", "قلعة جعبر" },
                    { "raqqa-resafa", "archaeological", "raqqa-rasafa", "Desert city built of glowing gypsum stone with massive cisterns.", null, "Resafa (Sergiopolis)", "آثار الرصافة" },
                    { "raqqa-walls-baghdad-gate", "historical", "raqqa-city", "Abbasid-era mud-brick walls and the grand historical Baghdad Gate.", null, "Raqqa Walls & Baghdad Gate", "أسوار الرقة وباب بغداد" },
                    { "rif-dimashq-ain-fijah", "nature", "rif-dimashq-wadi-barada", "Picturesque gorge along Barada River with riverside restaurants.", null, "Wadi Barada & Ain Fijah", "وادي بردى وعين الفيجة" },
                    { "rif-dimashq-bloudan-resort", "nature", "rif-dimashq-bloudan", "Cool mountain towns famous for fresh air, orchards, and restaurants.", null, "Bloudan & Zabadani Resorts", "مصايف بلودان والزبداني" },
                    { "rif-dimashq-maalula-village", "cultural", "rif-dimashq-maalula", "Mountain town with St. Thecla Gorge and St. Sergius Monastery.", null, "Maalula Village & Monasteries", "بلدة ومعالم معلولة" },
                    { "rif-dimashq-mousa-cave", "nature", "rif-dimashq-bloudan", "Mountain cave with an underground lake navigable by small boats.", null, "Mousa Cave Bloudan", "مغارة موسى" },
                    { "rif-dimashq-saidnaya-monastery", "cultural", "rif-dimashq-saidnaya", "6th-century Byzantine hilltop pilgrimage monastery.", null, "Convent of Our Lady of Saidnaya", "دير سيدة صيدنايا" },
                    { "rif-dimashq-sayyida-zeinab", "cultural", "rif-dimashq-sayyida-zeinab", "Grand Islamic shrine featuring golden domes and mosaic mirror halls.", null, "Sayyida Zeinab Shrine", "مقام السيدة زينب" },
                    { "tartus-amrit-site", "archaeological", "tartus-city", "Ancient Phoenician site featuring a rock-cut water temple and stadium.", null, "Amrit Archaeological Site", "عمريت الأثري" },
                    { "tartus-arwad-island", "historical", "tartus-arwad", "Syria's only inhabited island, famous for ship-building and sea fort.", null, "Arwad Island & Citadel", "جزيرة وقلعة أرواد" },
                    { "tartus-dreikish-springs", "nature", "tartus-dreikish", "Capital of mineral water in Syria, surrounded by red-roofed houses.", null, "Dreikish Mineral Springs", "الدريكيش ونبعها" },
                    { "tartus-dwayyat-cave", "nature", "tartus-mishta-al-halo", "Limestone cave known for stalactites, stalagmites, and light shafts.", null, "Dwayyat Cave", "مغارة الضوايات" },
                    { "tartus-marqab-castle", "historical", "tartus-baniyas", "Massive black basalt Knights Hospitaller castle overlooking the sea.", null, "Marqab Castle (Margat)", "قلعة المرقب" },
                    { "tartus-mishta-al-halo", "nature", "tartus-mishta-al-halo", "Famous mountain summer resort town with lush greenery and hotels.", null, "Mishta al-Halo Resort", "مشتى الحلو" },
                    { "tartus-safita-tower", "historical", "tartus-safita", "Crusader keep housing a church below and military hall above.", null, "White Tower of Safita", "برج صافيتا (البرج الأبيض)" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AspNetRoleClaims_RoleId",
                table: "AspNetRoleClaims",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "RoleNameIndex",
                table: "AspNetRoles",
                column: "NormalizedName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserClaims_UserId",
                table: "AspNetUserClaims",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserLogins_UserId",
                table: "AspNetUserLogins",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserRoles_RoleId",
                table: "AspNetUserRoles",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "EmailIndex",
                table: "AspNetUsers",
                column: "NormalizedEmail");

            migrationBuilder.CreateIndex(
                name: "UserNameIndex",
                table: "AspNetUsers",
                column: "NormalizedUserName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Cities_RegionId",
                table: "Cities",
                column: "RegionId");

            migrationBuilder.CreateIndex(
                name: "IX_Comments_PostId",
                table: "Comments",
                column: "PostId");

            migrationBuilder.CreateIndex(
                name: "IX_Places_CityId",
                table: "Places",
                column: "CityId");

            migrationBuilder.CreateIndex(
                name: "IX_Posts_Category",
                table: "Posts",
                column: "Category");

            migrationBuilder.CreateIndex(
                name: "IX_Posts_RegionId",
                table: "Posts",
                column: "RegionId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AspNetRoleClaims");

            migrationBuilder.DropTable(
                name: "AspNetUserClaims");

            migrationBuilder.DropTable(
                name: "AspNetUserLogins");

            migrationBuilder.DropTable(
                name: "AspNetUserRoles");

            migrationBuilder.DropTable(
                name: "AspNetUserTokens");

            migrationBuilder.DropTable(
                name: "Comments");

            migrationBuilder.DropTable(
                name: "Places");

            migrationBuilder.DropTable(
                name: "PostLikes");

            migrationBuilder.DropTable(
                name: "AspNetRoles");

            migrationBuilder.DropTable(
                name: "AspNetUsers");

            migrationBuilder.DropTable(
                name: "Cities");

            migrationBuilder.DropTable(
                name: "Posts");

            migrationBuilder.DropTable(
                name: "Regions");
        }
    }
}
