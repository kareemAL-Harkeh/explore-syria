using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Explorer.Infrastructure.Migrations;

/// <summary>Favorites, reviews (with photos), trip planner, in-app notifications and hotel photos.</summary>
[DbContext(typeof(ExplorerDbContext))]
[Migration("20261205000000_AddFavoritesReviewsTripsNotifications")]
public sealed class AddFavoritesReviewsTripsNotifications : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE "Hotels" ADD COLUMN "ImageUrl" text NULL;

            CREATE TABLE "Favorites" (
                "Id" uuid NOT NULL,
                "UserId" character varying(450) NOT NULL,
                "TargetType" character varying(20) NOT NULL,
                "TargetId" character varying(200) NOT NULL,
                "CreatedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_Favorites" PRIMARY KEY ("Id"),
                CONSTRAINT "FK_Favorites_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE
            );
            CREATE UNIQUE INDEX "IX_Favorites_UserId_TargetType_TargetId" ON "Favorites" ("UserId", "TargetType", "TargetId");

            CREATE TABLE "Reviews" (
                "Id" uuid NOT NULL,
                "UserId" character varying(450) NOT NULL,
                "UserName" character varying(150) NOT NULL,
                "TargetType" character varying(20) NOT NULL,
                "TargetId" character varying(200) NOT NULL,
                "Rating" integer NOT NULL,
                "Comment" character varying(2000),
                "ImageUrls" text[] NOT NULL,
                "CreatedAt" timestamp with time zone NOT NULL,
                "UpdatedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_Reviews" PRIMARY KEY ("Id"),
                CONSTRAINT "FK_Reviews_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE
            );
            CREATE INDEX "IX_Reviews_TargetType_TargetId_CreatedAt" ON "Reviews" ("TargetType", "TargetId", "CreatedAt");
            CREATE UNIQUE INDEX "IX_Reviews_UserId_TargetType_TargetId" ON "Reviews" ("UserId", "TargetType", "TargetId");

            CREATE TABLE "Notifications" (
                "Id" uuid NOT NULL,
                "RecipientId" character varying(450) NOT NULL,
                "ActorId" character varying(450) NOT NULL,
                "ActorName" character varying(150) NOT NULL,
                "Type" character varying(20) NOT NULL,
                "PostId" uuid,
                "PostTitle" character varying(200),
                "IsRead" boolean NOT NULL,
                "CreatedAt" timestamp with time zone NOT NULL,
                "ReadAt" timestamp with time zone,
                CONSTRAINT "PK_Notifications" PRIMARY KEY ("Id"),
                CONSTRAINT "FK_Notifications_AspNetUsers_RecipientId" FOREIGN KEY ("RecipientId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_Notifications_AspNetUsers_ActorId" FOREIGN KEY ("ActorId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_Notifications_Posts_PostId" FOREIGN KEY ("PostId") REFERENCES "Posts" ("Id") ON DELETE CASCADE
            );
            CREATE INDEX "IX_Notifications_RecipientId_IsRead_CreatedAt" ON "Notifications" ("RecipientId", "IsRead", "CreatedAt");
            CREATE INDEX "IX_Notifications_ActorId" ON "Notifications" ("ActorId");
            CREATE INDEX "IX_Notifications_PostId" ON "Notifications" ("PostId");

            CREATE TABLE "Trips" (
                "Id" uuid NOT NULL,
                "UserId" character varying(450) NOT NULL,
                "Title" character varying(120) NOT NULL,
                "Description" character varying(1000),
                "CreatedAt" timestamp with time zone NOT NULL,
                "UpdatedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_Trips" PRIMARY KEY ("Id"),
                CONSTRAINT "FK_Trips_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE
            );
            CREATE INDEX "IX_Trips_UserId_UpdatedAt" ON "Trips" ("UserId", "UpdatedAt");

            CREATE TABLE "TripStops" (
                "Id" uuid NOT NULL,
                "TripId" uuid NOT NULL,
                "PlaceId" text NOT NULL,
                "DayNumber" integer NOT NULL,
                "SortOrder" integer NOT NULL,
                "Note" character varying(500),
                CONSTRAINT "PK_TripStops" PRIMARY KEY ("Id"),
                CONSTRAINT "FK_TripStops_Trips_TripId" FOREIGN KEY ("TripId") REFERENCES "Trips" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_TripStops_Places_PlaceId" FOREIGN KEY ("PlaceId") REFERENCES "Places" ("Id") ON DELETE CASCADE
            );
            CREATE INDEX "IX_TripStops_TripId_DayNumber_SortOrder" ON "TripStops" ("TripId", "DayNumber", "SortOrder");
            CREATE INDEX "IX_TripStops_PlaceId" ON "TripStops" ("PlaceId");
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS "TripStops";
            DROP TABLE IF EXISTS "Trips";
            DROP TABLE IF EXISTS "Notifications";
            DROP TABLE IF EXISTS "Reviews";
            DROP TABLE IF EXISTS "Favorites";
            ALTER TABLE "Hotels" DROP COLUMN IF EXISTS "ImageUrl";
            """);
    }
}
