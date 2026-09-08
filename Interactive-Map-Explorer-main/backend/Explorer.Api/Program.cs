using MediatR;
using Explorer.Infrastructure.Persistence;
using Explorer.Infrastructure.Data;
using Explorer.Domain.Users.Entities;
using Scalar.AspNetCore;
using Microsoft.AspNetCore.Identity;
using Explorer.Api.Middleware; // 👈 إضافة مسار الـ ExceptionHandler

var builder = WebApplication.CreateBuilder(args);

// ==================== 1. Core Services Setup ====================
var connectionString = builder.Configuration.GetConnectionString("Default");
if (string.IsNullOrEmpty(connectionString))
{
    throw new InvalidOperationException("Connection string 'Default' is not configured.");
}

builder.Services.AddInfrastructure(connectionString, builder.Configuration);
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(Explorer.Application.Regions.Queries.GetAllRegionsQuery).Assembly));

// 🌟 تسجيل الـ Global Exception Handler مع ProblemDetails
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

builder.Services.AddControllers();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAllOrigins", policy =>
    {
        policy.AllowAnyHeader()
              .AllowAnyMethod()
              .AllowAnyOrigin();
    });
});

builder.Services.AddOpenApi();

var app = builder.Build();

// ==================== 2. Global Exception Handling ====================
// 🌟 تفعيل الـ Exception Handling Middleware الجديد
app.UseExceptionHandler();

// ==================== 3. Database Initializer & Identity Seeding ====================
if (!args.Contains("--ef-design-time"))
{
    try
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        
        await DbIdentityInitializer.EnsureAdminUserAsync(userManager, roleManager);
    }
    catch (Exception ex)
    {
        var logger = app.Services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while initializing the database.");
    }
}

// ==================== 4. HTTP Request Pipeline ====================
app.UseCors("AllowAllOrigins");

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

// Serve Static Files / React Single Page Application (SPA) Fallback in Production
if (!app.Environment.IsDevelopment())
{
    var clientDist = Path.Combine(app.Environment.ContentRootPath, "..", "..", "dist", "public");
    if (Directory.Exists(clientDist))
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
            var indexPath = Path.Combine(clientDist, "index.html");
            context.Response.ContentType = "text/html";
            await context.Response.SendFileAsync(indexPath);
        });
    }
}

app.MapControllers();

app.Run();