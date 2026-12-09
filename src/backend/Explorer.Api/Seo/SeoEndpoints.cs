using System.Security;
using System.Text;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Seo;

public static class SeoEndpoints
{
    private const int MaxSitemapUrls = 45000;

    public static IEndpointRouteBuilder MapSeoEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/robots.txt", (HttpContext context, IConfiguration configuration) =>
        {
            var siteUrl = SeoSite.ResolveUrl(configuration, context.Request);
            var body = string.Join('\n',
                "User-agent: *",
                "Allow: /",
                "Disallow: /admin",
                "Disallow: /api/",
                "Disallow: /login",
                "Disallow: /register",
                "Disallow: /favorites",
                "Disallow: /trips",
                $"Sitemap: {siteUrl}/sitemap.xml",
                string.Empty);

            context.Response.Headers.CacheControl = "public, max-age=3600";
            return Results.Text(body, "text/plain; charset=utf-8");
        });

        app.MapGet("/sitemap.xml", async (HttpContext context, IConfiguration configuration, ExplorerDbContext db, CancellationToken ct) =>
        {
            var siteUrl = SeoSite.ResolveUrl(configuration, context.Request);

            var paths = new List<string> { "/", "/places", "/posts", "/about" };
            paths.AddRange((await db.Regions.AsNoTracking().OrderBy(r => r.Id).Select(r => r.Id).ToListAsync(ct))
                .Select(id => $"/regions/{Uri.EscapeDataString(id)}"));
            paths.AddRange((await db.Cities.AsNoTracking().OrderBy(c => c.Id).Select(c => c.Id).ToListAsync(ct))
                .Select(id => $"/cities/{Uri.EscapeDataString(id)}"));
            paths.AddRange((await db.Places.AsNoTracking().OrderBy(p => p.Id).Select(p => p.Id).ToListAsync(ct))
                .Select(id => $"/places/{Uri.EscapeDataString(id)}"));

            var xml = new StringBuilder();
            xml.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
            xml.AppendLine("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">");
            foreach (var path in paths.Take(MaxSitemapUrls))
            {
                xml.Append("  <url><loc>").Append(SecurityElement.Escape(siteUrl + path)).AppendLine("</loc></url>");
            }
            xml.AppendLine("</urlset>");

            context.Response.Headers.CacheControl = "public, max-age=3600";
            return Results.Text(xml.ToString(), "application/xml; charset=utf-8");
        });

        return app;
    }
}
