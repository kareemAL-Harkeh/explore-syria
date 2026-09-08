using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Explorer.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddLocationToPlaces : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetUserRoles",
                keyColumns: new[] { "RoleId", "UserId" },
                keyValues: new object[] { "roles-admin-guid-001", "user-admin-001" });

            migrationBuilder.DeleteData(
                table: "AspNetUserRoles",
                keyColumns: new[] { "RoleId", "UserId" },
                keyValues: new object[] { "roles-influencer-guid-003", "user-influencer-003" });

            migrationBuilder.DeleteData(
                table: "AspNetUserRoles",
                keyColumns: new[] { "RoleId", "UserId" },
                keyValues: new object[] { "roles-user-guid-002", "user-standard-002" });

            migrationBuilder.DeleteData(
                table: "Comments",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-100000000001"));

            migrationBuilder.DeleteData(
                table: "Posts",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002");

            migrationBuilder.DeleteData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001");

            migrationBuilder.DeleteData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003");

            migrationBuilder.DeleteData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002");

            migrationBuilder.DeleteData(
                table: "Posts",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000001"));

            migrationBuilder.AddColumn<double>(
                name: "Latitude",
                table: "Places",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Longitude",
                table: "Places",
                type: "double precision",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-al-jdeideh",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-citadel",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-covered-souks",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-cyrrhus",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-kafr-janneh",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-midanki-lake",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-st-simeon",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-al-qurya-monument",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-ariqa-cave",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-dahr-al-jabal",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-qanawat-site",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-salkhad-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-shahba-site",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-al-hamidiyah",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-azm-palace",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-citadel",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-mount-qasioun",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-old-city",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-st-ananias",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-tekkiye-sulaymaniyya",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-umayyad-mosque",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-bosra-amphitheater",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-izra-st-george",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-muzeirib-lake",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-omari-mosque",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-tell-shehab-falls",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-yarmouk-valley",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-dura-europos",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-hanging-bridge",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-hawijat-sakr",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-mari",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-rahba-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-apamea",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-azm-palace",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-masyaf-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-norias",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-qasr-ibn-wardan",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-taybat-mosaic",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-wadi-al-uyoun",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hasakah-ain-diwar-bridge",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hasakah-jabal-abd-al-aziz",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hasakah-ras-al-ain-springs",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hasakah-tell-brak",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hasakah-tell-halaf",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hasakah-tell-mozan",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-fakhr-al-din-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-khalid-mosque",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-krak-des-chevaliers",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-palmyra-ruins",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-st-george-monastery",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-um-al-zennar",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-wadi-al-nasara",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-al-bara",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-ebla-site",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-harem-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-harem-springs",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-jabal-arbain",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-qalb-lozeh",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-jableh-amphitheater",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-kessab-town",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-mashqita-lakes",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-ras-al-basit",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-saladin-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-salnfa-resort",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-ugarit",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-wadi-qandil",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-banyas-waterfalls",
                columns: new[] { "Latitude", "Longitude", "NameArabic" },
                values: new object[] { null, null, "نبع وشلالات بانياس" });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-birket-ram",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-fawwar-spring",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-mount-hermon",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-nimrod-fortress",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-old-town",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "raqqa-great-mosque",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "raqqa-lake-assad",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "raqqa-qalat-jaabar",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "raqqa-resafa",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "raqqa-walls-baghdad-gate",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-ain-fijah",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-bloudan-resort",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-maalula-village",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-mousa-cave",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-saidnaya-monastery",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-sayyida-zeinab",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-amrit-site",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-arwad-island",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-dreikish-springs",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-dwayyat-cave",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-marqab-castle",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-mishta-al-halo",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "tartus-safita-tower",
                columns: new[] { "Latitude", "Longitude" },
                values: new object[] { null, null });

            migrationBuilder.CreateIndex(
                name: "IX_Places_Category",
                table: "Places",
                column: "Category");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Places_Category",
                table: "Places");

            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "Places");

            migrationBuilder.DropColumn(
                name: "Longitude",
                table: "Places");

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

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "quneitra-banyas-waterfalls",
                column: "NameArabic",
                value: "نبع وشلالات بانيas");

            migrationBuilder.InsertData(
                table: "Posts",
                columns: new[] { "Id", "AuthorId", "AuthorName", "Category", "Content", "CreatedAt", "ImageUrl", "RegionId", "Title" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-000000000001"), "user-influencer-003", "Syrian Explorer Influencer", "تاريخية", "الجامع الأموي، الشوارع المرصوفة بالحصى، ورائحة الياسمين الدمشقي التي تفوح من بيوتها الأثرية. جولة لا تُنسى في أقدم عاصمة مأهولة في التاريخ.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "/umayyad.jpg", "damascus", "سحر دمشق القديمة وحاراتها التاريخية" },
                    { new Guid("00000000-0000-0000-0000-000000000002"), "user-admin-001", "System Administrator", "قلاع", "تعتبر قلعة حلب إحدى أقدم وأكبر القلاع في العالم. صمدت عبر العصور لتشهد على عظمة الحضارات التي مرت على هذه المدينة العريقة.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", "aleppo", "شموخ قلعة حلب التاريخية" }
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
                table: "Comments",
                columns: new[] { "Id", "CreatedAt", "PostId", "Text", "UserId", "UserName" },
                values: new object[] { new Guid("00000000-0000-0000-0000-100000000001"), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new Guid("00000000-0000-0000-0000-000000000001"), "مكان ساحر جداً، تصوير رائع كوتش!", "user-standard-002", "Kareem Firas" });
        }
    }
}
