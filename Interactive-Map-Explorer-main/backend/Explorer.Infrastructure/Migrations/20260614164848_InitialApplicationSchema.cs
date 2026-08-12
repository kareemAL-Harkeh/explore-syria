using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Explorer.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialApplicationSchema : Migration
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
                name: "Places",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    RegionId = table.Column<string>(type: "text", nullable: false),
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
                        name: "FK_Places_Regions_RegionId",
                        column: x => x.RegionId,
                        principalTable: "Regions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "roles-admin-guid-001", "560fc41e-c9e6-415a-9b06-3b21c95baad5", "Admin", "ADMIN" },
                    { "roles-influencer-guid-003", "18cc3922-f0be-4ab2-8979-8313eda10de9", "Influencer", "INFLUENCER" },
                    { "roles-user-guid-002", "c37d6bd2-fddb-4586-8c76-3b4ba081aa72", "User", "USER" }
                });

            migrationBuilder.InsertData(
                table: "AspNetUsers",
                columns: new[] { "Id", "AccessFailedCount", "Address", "ConcurrencyStamp", "CreatedAt", "DateOfBirth", "Email", "EmailConfirmed", "FullName", "LockoutEnabled", "LockoutEnd", "NormalizedEmail", "NormalizedUserName", "PasswordHash", "PhoneNumber", "PhoneNumberConfirmed", "SecurityStamp", "TwoFactorEnabled", "UserName", "UserRole" },
                values: new object[,]
                {
                    { "user-admin-001", 0, "Damascus Head Office", "STATIC-CONCURRENCY-FOR-ADMIN-USER-001", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(1995, 5, 15, 0, 0, 0, 0, DateTimeKind.Utc), "admin@interactive-map.local", true, "System Administrator", false, null, "ADMIN@INTERACTIVE-MAP.LOCAL", "ADMIN@INTERACTIVE-MAP.LOCAL", "AQAAAAIAAYagAAAAEFRTBCos+1aTGQn8t3YbHle29MvG4mUHEEiC16o84cURGRkWpBhDR+IbjR/x1UvXvw==", null, false, "STATIC-STAMP-FOR-ADMIN-USER-001", false, "admin@interactive-map.local", "Admin" },
                    { "user-influencer-003", 0, "Latakia, Syria", "STATIC-CONCURRENCY-FOR-INFLUENCER-USER-003", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(1998, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "traveler.syria@influencers.local", true, "Syrian Explorer Influencer", false, null, "TRAVELER.SYRIA@INFLUENCERS.LOCAL", "TRAVELER.SYRIA@INFLUENCERS.LOCAL", "AQAAAAIAAYagAAAAEI90PjYAu1O6TJuHcubd7dzk7x2AW5jr4ixF4yemXH9xigAaf3yP6QEOEqmwbJ7fHg==", null, false, "STATIC-STAMP-FOR-INFLUENCER-USER-003", false, "traveler.syria@influencers.local", "Influencer" },
                    { "user-standard-002", 0, "Aleppo, Syria", "STATIC-CONCURRENCY-FOR-STANDARD-USER-002", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2001, 8, 20, 0, 0, 0, 0, DateTimeKind.Utc), "kareem@explorer.local", true, "Kareem Firas", false, null, "KAREEM@EXPLORER.LOCAL", "KAREEM@EXPLORER.LOCAL", "AQAAAAIAAYagAAAAECRdD8m1YOnXcScMW0hcoeDVhZQHdG3XE+yflsX+hjhIxweU4hTciZ6bSYY2qXWQ6w==", null, false, "STATIC-STAMP-FOR-STANDARD-USER-002", false, "kareem@explorer.local", "User" }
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
                    { "homs", "Located at the heart of Syria...", new[] { "Krak des Chevaliers" }, null, "Homs", "حمص" },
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
                table: "Places",
                columns: new[] { "Id", "Category", "Description", "ImageUrl", "Name", "NameArabic", "RegionId" },
                values: new object[,]
                {
                    { "aleppo-citadel", "historical", "One of the oldest and largest castles...", null, "Citadel of Aleppo", "قلعة حلب", "aleppo" },
                    { "aleppo-covered-souks", "cultural", "The largest covered historic market...", null, "Ancient Covered Souks", "أسواق حلب القديمة", "aleppo" },
                    { "as-suwayda-shahba", "archaeological", "Birthplace of Roman Emperor...", null, "Shahba", "شهبا", "as-suwayda" },
                    { "damascus-azm-palace", "cultural", "An 18th-century Ottoman palace...", null, "Azm Palace", "قصر العظم", "damascus" },
                    { "damascus-citadel", "historical", "A large medieval fortified palace...", null, "Damascus Citadel", "قلعة دمشق", "damascus" },
                    { "damascus-umayyad-mosque", "historical", "One of the largest and oldest mosques...", null, "Umayyad Mosque", "الجامع الأموي", "damascus" },
                    { "daraa-bosra-theater", "archaeological", "The best-preserved Roman theater...", null, "Bosra Roman Theater", "المسرح الروماني في بصرى", "daraa" },
                    { "deir-ez-zor-dura-europos", "archaeological", "An ancient Hellenistic city...", null, "Dura-Europos", "دورا أوروبوس", "deir-ez-zor" },
                    { "hama-norias", "cultural", "Giant wooden water wheels...", null, "Norias of Hama", "نواعير حماة", "hama" },
                    { "homs-krak-des-chevaliers", "historical", "Perhaps the finest example of Crusader castle...", null, "Krak des Chevaliers", "قلعة الحصن", "homs" },
                    { "idlib-dead-cities", "archaeological", "A remarkable collection of over 700 abandoned settlements...", null, "Dead Cities", "المدن الميتة", "idlib" },
                    { "latakia-saladin-castle", "historical", "A spectacular fortress perched on a mountain...", null, "Saladin Castle", "قلعة صلاح الدين", "latakia" },
                    { "latakia-ugarit", "archaeological", "Ancient Bronze Age port city...", null, "Ugarit Archaeological Site", "أوغاريت", "latakia" },
                    { "rif-dimashq-maalula", "cultural", "An ancient village nestled...", null, "Maalula", "معلولا", "rif-dimashq" }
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
                name: "IX_Places_RegionId",
                table: "Places",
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
                name: "Places");

            migrationBuilder.DropTable(
                name: "AspNetRoles");

            migrationBuilder.DropTable(
                name: "AspNetUsers");

            migrationBuilder.DropTable(
                name: "Regions");
        }
    }
}
