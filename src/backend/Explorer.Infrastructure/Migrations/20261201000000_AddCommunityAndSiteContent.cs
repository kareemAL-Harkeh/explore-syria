using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Explorer.Infrastructure.Migrations;

[DbContext(typeof(ExplorerDbContext))]
[Migration("20261201000000_AddCommunityAndSiteContent")]
public sealed class AddCommunityAndSiteContent : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE "UserFollows" (
                "FollowerId" character varying(450) NOT NULL,
                "FollowedId" character varying(450) NOT NULL,
                "CreatedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_UserFollows" PRIMARY KEY ("FollowerId", "FollowedId"),
                CONSTRAINT "FK_UserFollows_AspNetUsers_FollowerId" FOREIGN KEY ("FollowerId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_UserFollows_AspNetUsers_FollowedId" FOREIGN KEY ("FollowedId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE
            );
            CREATE INDEX "IX_UserFollows_FollowedId" ON "UserFollows" ("FollowedId");

            CREATE TABLE "PostReports" (
                "Id" uuid NOT NULL,
                "PostId" uuid NOT NULL,
                "ReporterId" character varying(450) NOT NULL,
                "Reason" character varying(80) NOT NULL,
                "Details" character varying(1000),
                "Status" character varying(20) NOT NULL,
                "CreatedAt" timestamp with time zone NOT NULL,
                "ReviewedAt" timestamp with time zone,
                "ReviewedBy" character varying(450),
                CONSTRAINT "PK_PostReports" PRIMARY KEY ("Id"),
                CONSTRAINT "FK_PostReports_Posts_PostId" FOREIGN KEY ("PostId") REFERENCES "Posts" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_PostReports_AspNetUsers_ReporterId" FOREIGN KEY ("ReporterId") REFERENCES "AspNetUsers" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_PostReports_AspNetUsers_ReviewedBy" FOREIGN KEY ("ReviewedBy") REFERENCES "AspNetUsers" ("Id") ON DELETE SET NULL
            );
            CREATE UNIQUE INDEX "IX_PostReports_PostId_ReporterId" ON "PostReports" ("PostId", "ReporterId");
            CREATE INDEX "IX_PostReports_Status" ON "PostReports" ("Status");

            CREATE TABLE "SiteContents" (
                "Id" uuid NOT NULL,
                "ContentType" character varying(40) NOT NULL,
                "Title" character varying(200) NOT NULL,
                "Description" text NOT NULL,
                "Tag" character varying(80),
                "Accent" character varying(20),
                "ImageUrl" character varying(500),
                "Season" character varying(20),
                "RegionId" character varying(100),
                "SortOrder" integer NOT NULL,
                "IsPublished" boolean NOT NULL,
                "CreatedAt" timestamp with time zone NOT NULL,
                "UpdatedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_SiteContents" PRIMARY KEY ("Id")
            );
            CREATE INDEX "IX_SiteContents_ContentType_Season_IsPublished_SortOrder"
                ON "SiteContents" ("ContentType", "Season", "IsPublished", "SortOrder");
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("DROP TABLE IF EXISTS \"SiteContents\"; DROP TABLE IF EXISTS \"PostReports\"; DROP TABLE IF EXISTS \"UserFollows\";");
    }
}
