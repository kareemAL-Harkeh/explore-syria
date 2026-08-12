using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Explorer.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPostsCommunitySystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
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
                    RegionName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Posts", x => x.Id);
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

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001",
                column: "ConcurrencyStamp",
                value: "e002c298-9713-4dba-a12a-0bc6ffce9839");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003",
                column: "ConcurrencyStamp",
                value: "492923f0-a50d-4ce8-8487-21a9528a0cfe");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002",
                column: "ConcurrencyStamp",
                value: "8726b352-e961-4bae-ad9b-cea4fb182b39");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEA2qABnPApfecI1OfX+w07KiRqI/jAD2J+S5AZQb8AJ6+YQcRXLhDSYCfmaKZOxCxQ==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEPpGf1UF+cusjh8QIRMa4r+IfMTn3f5JbNpiKMz6DRqszMluKAc1Q80yg0fvg0Cj5Q==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEBLj7KGIx+9THR29+fyxX/ELeXUSvRobHNlNbepX9rsO9+yJ3qhdNqxOmXuF/MJibQ==");

            migrationBuilder.InsertData(
                table: "Posts",
                columns: new[] { "Id", "AuthorId", "AuthorName", "Content", "CreatedAt", "ImageUrl", "RegionName", "Title" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-000000000001"), "user-influencer-003", "Syrian Explorer Influencer", "الجامع الأموي، الشوارع المرصوفة بالحصى، ورائحة الياسمين الدمشقي التي تفوح من بيوتها الأثرية. جولة لا تُنسى في أقدم عاصمة مأهولة في التاريخ.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "/umayyad.jpg", "دمشق", "سحر دمشق القديمة وحاراتها التاريخية" },
                    { new Guid("00000000-0000-0000-0000-000000000002"), "user-admin-001", "System Administrator", "تعتبر قلعة حلب إحدى أقدم وأكبر القلاع في العالم. صمدت عبر العصور لتشهد على عظمة الحضارات التي مرت على هذه المدينة العريقة.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", "حلب", "شموخ قلعة حلب التاريخية" }
                });

            migrationBuilder.UpdateData(
                table: "Regions",
                keyColumn: "Id",
                keyValue: "homs",
                column: "Highlights",
                value: new[] { "Krak des Chevalier" });

            migrationBuilder.InsertData(
                table: "Comments",
                columns: new[] { "Id", "CreatedAt", "PostId", "Text", "UserId", "UserName" },
                values: new object[] { new Guid("00000000-0000-0000-0000-100000000001"), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new Guid("00000000-0000-0000-0000-000000000001"), "مكان ساحر جداً، تصوير رائع كوتش!", "user-standard-002", "Kareem Firas" });

            migrationBuilder.CreateIndex(
                name: "IX_Comments_PostId",
                table: "Comments",
                column: "PostId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Comments");

            migrationBuilder.DropTable(
                name: "PostLikes");

            migrationBuilder.DropTable(
                name: "Posts");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001",
                column: "ConcurrencyStamp",
                value: "560fc41e-c9e6-415a-9b06-3b21c95baad5");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003",
                column: "ConcurrencyStamp",
                value: "18cc3922-f0be-4ab2-8979-8313eda10de9");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002",
                column: "ConcurrencyStamp",
                value: "c37d6bd2-fddb-4586-8c76-3b4ba081aa72");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEFRTBCos+1aTGQn8t3YbHle29MvG4mUHEEiC16o84cURGRkWpBhDR+IbjR/x1UvXvw==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEI90PjYAu1O6TJuHcubd7dzk7x2AW5jr4ixF4yemXH9xigAaf3yP6QEOEqmwbJ7fHg==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAECRdD8m1YOnXcScMW0hcoeDVhZQHdG3XE+yflsX+hjhIxweU4hTciZ6bSYY2qXWQ6w==");

            migrationBuilder.UpdateData(
                table: "Regions",
                keyColumn: "Id",
                keyValue: "homs",
                column: "Highlights",
                value: new[] { "Krak des Chevaliers" });
        }
    }
}
