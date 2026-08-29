using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Explorer.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCityRelations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CityId",
                table: "Places",
                type: "text",
                nullable: true);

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
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001",
                column: "ConcurrencyStamp",
                value: "a954a906-8f81-4182-9efe-2518fd4cae3b");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003",
                column: "ConcurrencyStamp",
                value: "a30c6575-f465-4ec8-84b4-f7898aaf1e74");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002",
                column: "ConcurrencyStamp",
                value: "b490e37d-a660-4f83-916b-19b91dd642b9");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEIMG8sgoIlVdmlgjqh0YyoHMRsHyUAeKIQFgU9WIsqabJwxxFncHPLS/CMPrSwj9FA==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEItMoDORmKaBx36/8CJotLdBbVO1nsTifcwFxYIgjpL76OFhgEdHXGlJUojybrtISw==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEEnQEsQCoGnLtp5aBGUw8Fb9+wpg2KidT9HtlwfTRQOOQi3qiQ7hOokv9rI6sXb/7Q==");

            migrationBuilder.InsertData(
                table: "Cities",
                columns: new[] { "Id", "Description", "ImageUrl", "Name", "NameArabic", "RegionId" },
                values: new object[,]
                {
                    { "aleppo-city", "Historic city known for its bustling souks and citadel.", "/assets/22.jfif", "Aleppo", "حلب", "aleppo" },
                    { "damascus-city", "Syrian capital and one of the oldest cities in the world.", "/assets/111.jfif", "Damascus", "دمشق", "damascus" },
                    { "daraa-city", "Southern city near the historical trade and Roman routes.", "/assets/22.jfif", "Daraa", "درعا", "daraa" },
                    { "deir-ez-zor-city", "Desert city shaped by the Euphrates and trade routes.", "/assets/33.jfif", "Deir ez-Zor", "دير الزور", "deir-ez-zor" },
                    { "hama-city", "City of the famous norias and riverfront heritage.", "/assets/33.jfif", "Hama", "حماة", "hama" },
                    { "hasakah-city", "Northeastern city with deep Mesopotamian and Assyrian heritage.", "/assets/111.jfif", "Hasakah", "الحسكة", "al-hasakah" },
                    { "homs-city", "A central Syrian city with an important strategic and cultural legacy.", "/assets/33.jfif", "Homs", "حمص", "homs" },
                    { "idlib-city", "Northwest city famous for its heritage and countryside.", "/assets/111.jfif", "Idlib", "إدلب", "idlib" },
                    { "latakia-city", "Coastal city on the Mediterranean with a deep harbor history.", "/assets/111.jfif", "Latakia", "اللاذقية", "latakia" },
                    { "quneitra-city", "Frontier city with striking views over the Golan landscape.", "/assets/111.jfif", "Quneitra", "القنيطرة", "quneitra" },
                    { "raqqa-city", "Ancient city along the Euphrates with rich historic layers.", "/assets/22.jfif", "Raqqa", "الرقة", "ar-raqqah" },
                    { "suwayda-city", "Mountain city with a strong local identity and heritage.", "/assets/33.jfif", "As-Suwayda", "السويداء", "as-suwayda" },
                    { "tartus-city", "Historic coastal city with strong maritime heritage.", "/assets/22.jfif", "Tartus", "طرطوس", "tartus" }
                });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-citadel",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "aleppo-city", "One of the oldest and largest castles in the world." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-covered-souks",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "aleppo-city", "The largest covered historic market in the region." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-shahba",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "suwayda-city", "A notable historical site of local and Roman heritage." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-azm-palace",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "damascus-city", "An 18th-century Ottoman palace with exquisite architecture." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-citadel",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "damascus-city", "A large medieval fortified palace and landmark." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-umayyad-mosque",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "damascus-city", "One of the largest and oldest mosques in the Islamic world." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-bosra-theater",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "daraa-city", "The best-preserved Roman theater in Syria." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-dura-europos",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "deir-ez-zor-city", "An ancient Hellenistic city with extraordinary ruins." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-norias",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "hama-city", "Giant wooden water wheels and riverfront heritage." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-krak-des-chevaliers",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "homs-city", "Perhaps the finest example of a Crusader castle." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-dead-cities",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "idlib-city", "A remarkable collection of ancient settlements and ruins." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-saladin-castle",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "latakia-city", "A spectacular fortress perched on a mountain ridge." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-ugarit",
                columns: new[] { "CityId", "Description" },
                values: new object[] { "latakia-city", "Ancient Bronze Age port city with major discoveries." });

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-maalula",
                columns: new[] { "CityId", "Description" },
                values: new object[] { null, "An ancient village with remarkable Aramaic heritage." });

            migrationBuilder.CreateIndex(
                name: "IX_Places_CityId",
                table: "Places",
                column: "CityId");

            migrationBuilder.CreateIndex(
                name: "IX_Cities_RegionId",
                table: "Cities",
                column: "RegionId");

            migrationBuilder.AddForeignKey(
                name: "FK_Places_Cities_CityId",
                table: "Places",
                column: "CityId",
                principalTable: "Cities",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Places_Cities_CityId",
                table: "Places");

            migrationBuilder.DropTable(
                name: "Cities");

            migrationBuilder.DropIndex(
                name: "IX_Places_CityId",
                table: "Places");

            migrationBuilder.DropColumn(
                name: "CityId",
                table: "Places");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001",
                column: "ConcurrencyStamp",
                value: "a0294c32-51a4-4d2a-b3ef-4f5ad486edf2");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003",
                column: "ConcurrencyStamp",
                value: "dc0cb66b-640d-4510-9c41-b83ecf80b872");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002",
                column: "ConcurrencyStamp",
                value: "96e3d80f-f698-4394-8161-ae445616df73");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEGLTQnPLv6ep07dCdn4F4BOuqP8QDtf54R6Xp6Tr1lizm3i2UbCRZazMCj2T8gnDCw==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEABLcaU1gwQhSvsuHKNfjl7Qmo62o7bgLTP+C/8cN/8gac1b1hnGyIkTj8cHrDCBqw==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEPvJxcWBDVHacDpfAicA03nqV2XuM/vKu3GE5UXryUj1uQYhMv07FCwNEAKVjFOvNg==");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-citadel",
                column: "Description",
                value: "One of the oldest and largest castles...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "aleppo-covered-souks",
                column: "Description",
                value: "The largest covered historic market...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "as-suwayda-shahba",
                column: "Description",
                value: "Birthplace of Roman Emperor...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-azm-palace",
                column: "Description",
                value: "An 18th-century Ottoman palace...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-citadel",
                column: "Description",
                value: "A large medieval fortified palace...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "damascus-umayyad-mosque",
                column: "Description",
                value: "One of the largest and oldest mosques...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "daraa-bosra-theater",
                column: "Description",
                value: "The best-preserved Roman theater...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-dura-europos",
                column: "Description",
                value: "An ancient Hellenistic city...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "hama-norias",
                column: "Description",
                value: "Giant wooden water wheels...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "homs-krak-des-chevaliers",
                column: "Description",
                value: "Perhaps the finest example of Crusader castle...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "idlib-dead-cities",
                column: "Description",
                value: "A remarkable collection of over 700 abandoned settlements...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-saladin-castle",
                column: "Description",
                value: "A spectacular fortress perched on a mountain...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "latakia-ugarit",
                column: "Description",
                value: "Ancient Bronze Age port city...");

            migrationBuilder.UpdateData(
                table: "Places",
                keyColumn: "Id",
                keyValue: "rif-dimashq-maalula",
                column: "Description",
                value: "An ancient village nestled...");
        }
    }
}
