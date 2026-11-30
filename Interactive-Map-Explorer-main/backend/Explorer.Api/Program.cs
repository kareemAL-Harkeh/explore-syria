using System.Threading.RateLimiting;
using Explorer.Api.Middleware;
using Explorer.Application.Common.Behaviors;
using Explorer.Domain.Users.Entities;
using Explorer.Infrastructure.Persistence;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// ==================== 1. Core Services Setup ====================
var connectionString = builder.Configuration.GetConnectionString("Default");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Connection string 'Default' is not configured. Use 'dotnet user-secrets set \"ConnectionStrings:Default\" \"...\"' " +
        "(development) or the environment variable ConnectionStrings__Default (production).");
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
            policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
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
});

builder.Services.AddOpenApi();

var app = builder.Build();

// ==================== 2. Global Exception Handling ====================
app.UseExceptionHandler();

// ==================== 3. Roles & first admin ====================
if (!args.Contains("--ef-design-time"))
{
    try
    {
        using var scope = app.Services.CreateScope();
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
    }
}

// ==================== 4. HTTP Request Pipeline ====================
app.UseCors("Frontend");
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

        app.UseDefaultFiles(new DefaultFilesOptions
        {
            FileProvider = fileProvider,
            DefaultFileNames = { "index.html" },
        });

        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = fileProvider
        });

        app.MapFallback(async context =>
        {
            // Unknown /api routes must stay a real 404, not index.html.
            if (context.Request.Path.StartsWithSegments("/api"))
            {
                context.Response.StatusCode = StatusCodes.Status404NotFound;
                return;
            }

            context.Response.ContentType = "text/html";
            await context.Response.SendFileAsync(Path.Combine(clientDist, "index.html"));
        });
    }
}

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
