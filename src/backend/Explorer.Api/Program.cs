using System.Net;
using System.Threading.RateLimiting;
using Explorer.Api.Middleware;
using Explorer.Api.Seo;
using Explorer.Api.Services;
using Explorer.Application.Common.Behaviors;
using Explorer.Domain.Users.Entities;
using Explorer.Infrastructure.Data;
using Explorer.Infrastructure.Persistence;
using MediatR;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

// Load secrets from a local .env file (searched upwards from the working directory).
// .env is git-ignored: copy .env.example to .env and fill it in. Real environment variables work too.
try
{
    DotNetEnv.Env.TraversePath().Load();
}
catch (Exception)
{
    // No .env file found - fall back to user-secrets / real environment variables.
}

var builder = WebApplication.CreateBuilder(args);

// Ensure the web root exists before the static-file provider is created.
var configuredWebRoot = builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
Directory.CreateDirectory(configuredWebRoot);

// ==================== 1. Core Services Setup ====================
var connectionString = builder.Configuration.GetConnectionString("Default");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Connection string 'Default' is not configured. Copy .env.example to .env and set ConnectionStrings__Default, " +
        "or use 'dotnet user-secrets set \"ConnectionStrings:Default\" \"...\"' (development) / the environment variable ConnectionStrings__Default (production).");
}

builder.Services.AddInfrastructure(connectionString, builder.Configuration, builder.Environment.IsDevelopment());

builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(Explorer.Application.Regions.Queries.GetAllRegionsQuery).Assembly);
    // Runs the FluentValidation validators before every handler.
    cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
});
builder.Services.AddApplicationValidators();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

builder.Services.AddControllers();

// CORS: only the origins listed in Cors:AllowedOrigins may call the API from a browser.
// (Same-origin requests - the SPA served by this app, or the Vite dev proxy - do not need CORS.)
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials();
        }
    });
});

// Rate limiting for login / register (per client IP).
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    // Photo uploads attached to reviews: generous for people, tight enough to stop abuse.
    options.AddPolicy("uploads", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

builder.Services.AddSingleton<UploadedImageStore>();
builder.Services.AddSingleton<SpaSeoRenderer>();

builder.Services.AddOpenApi();

// Behind a reverse proxy (nginx, Azure, Railway...) the real client IP arrives in X-Forwarded-For.
// Without this the rate limiter would see the proxy's IP for every user. Enable with ForwardedHeaders__Enabled=true
// and list the proxy addresses in ForwardedHeaders__KnownProxies__0, __1 ... (loopback is trusted by default).
var forwardedHeadersEnabled = builder.Configuration.GetValue<bool>("ForwardedHeaders:Enabled");
if (forwardedHeadersEnabled)
{
    builder.Services.Configure<ForwardedHeadersOptions>(options =>
    {
        options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
        options.ForwardLimit = 1;
        var proxies = builder.Configuration.GetSection("ForwardedHeaders:KnownProxies").Get<string[]>() ?? Array.Empty<string>();
        foreach (var proxy in proxies)
        {
            if (IPAddress.TryParse(proxy, out var address)) options.KnownProxies.Add(address);
        }
    });
}

var app = builder.Build();

if (forwardedHeadersEnabled)
{
    app.UseForwardedHeaders();
}

// ==================== 2. Global Exception Handling & Browser Security ====================
app.UseExceptionHandler();
app.UseMiddleware<SecurityHeadersMiddleware>();

// ==================== 3. Roles & first admin ====================
if (!args.Contains("--ef-design-time"))
{
    try
    {
        using var scope = app.Services.CreateScope();

        // Apply pending EF Core migrations. On by default in Development; in production opt in with Database__AutoMigrate=true.
        var autoMigrate = app.Configuration.GetValue<bool?>("Database:AutoMigrate") ?? app.Environment.IsDevelopment();
        var db = scope.ServiceProvider.GetRequiredService<ExplorerDbContext>();
        if (autoMigrate)
        {
            await db.Database.MigrateAsync();
        }

        // Seed homepage editorial content once; all future edits are managed from the admin panel.
        try { await SiteContentSeeder.SeedAsync(db); }
        catch (Exception seedException) { app.Logger.LogWarning(seedException, "Homepage content seed was skipped; apply the latest database migration first."); }

        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

        await DbIdentityInitializer.EnsureAdminUserAsync(
            userManager, roleManager, app.Configuration, app.Environment.IsDevelopment(), logger);
    }
    catch (Exception ex)
    {
        var logger = app.Services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while initializing the database.");

        // Outside Development a half-initialised database (missing migrations, no admin account) must stop the
        // deployment so the platform keeps the previous healthy version, instead of serving a broken site.
        if (!app.Environment.IsDevelopment()) throw;
    }
}

// ==================== 4. HTTP Request Pipeline ====================
app.UseCors("Frontend");
app.UseMiddleware<CsrfProtectionMiddleware>();
app.UseRateLimiter();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}
else
{
    app.UseHttpsRedirection();
}

// User-uploaded images are served from the API's wwwroot/uploads directory.
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

// Serve the built React SPA (frontend/dist/public). Enabled outside Development, or with Spa:Enabled=true
// (the `npm start` script sets it).
var serveSpa = !app.Environment.IsDevelopment() || app.Configuration.GetValue<bool>("Spa:Enabled");
if (serveSpa)
{
    var clientDist = ResolveClientDist(app);
    if (clientDist is null)
    {
        app.Logger.LogWarning("SPA build not found. Run 'npm run build:client' in /frontend or set Spa:Path.");
    }
    else
    {
        var fileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(clientDist);

        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = fileProvider
        });

        // index.html is rendered per request (title, description, canonical, Open Graph, JSON-LD) for every route.
        var indexPath = Path.Combine(clientDist, "index.html");
        app.MapFallback(async context =>
        {
            var method = context.Request.Method;
            var isRead = HttpMethods.IsGet(method) || HttpMethods.IsHead(method);

            // Unknown /api routes and missing files (anything with an extension) must stay a real 404, not index.html.
            if (!isRead
                || context.Request.Path.StartsWithSegments("/api")
                || Path.HasExtension(context.Request.Path.Value))
            {
                context.Response.StatusCode = StatusCodes.Status404NotFound;
                return;
            }

            var renderer = context.RequestServices.GetRequiredService<SpaSeoRenderer>();
            var dbContext = context.RequestServices.GetRequiredService<ExplorerDbContext>();
            var result = await renderer.RenderAsync(indexPath, context, dbContext, context.RequestAborted);

            context.Response.StatusCode = result.StatusCode;
            context.Response.ContentType = "text/html; charset=utf-8";
            context.Response.Headers.CacheControl = "no-cache";
            await context.Response.WriteAsync(result.Html, context.RequestAborted);
        });
    }
}

app.MapSeoEndpoints();
app.MapControllers();

app.Run();

// Finds the folder that contains the built index.html, for `dotnet run` and for published output.
static string? ResolveClientDist(WebApplication app)
{
    var contentRoot = app.Environment.ContentRootPath;
    var candidates = new List<string>();

    var configured = app.Configuration["Spa:Path"];
    if (!string.IsNullOrWhiteSpace(configured)) candidates.Add(configured);

    candidates.Add(Path.Combine(contentRoot, "..", "..", "frontend", "dist", "public")); // dotnet run from Explorer.Api
    candidates.Add(Path.Combine(contentRoot, "..", "..", "dist", "public"));             // published to frontend/dist/backend
    candidates.Add(Path.Combine(AppContext.BaseDirectory, "..", "public"));
    candidates.Add(Path.Combine(contentRoot, "wwwroot"));

    return candidates
        .Select(Path.GetFullPath)
        .FirstOrDefault(p => File.Exists(Path.Combine(p, "index.html")));
}
