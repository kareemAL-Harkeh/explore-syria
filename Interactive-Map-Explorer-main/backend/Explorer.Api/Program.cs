using MediatR;
using Explorer.Infrastructure.Persistence;
using Explorer.Infrastructure.Data;
using Explorer.Domain.Users.Entities;
using Scalar.AspNetCore;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args);

// ==================== 1. إصلاح وتأمين سلسلة الاتصال ====================
var connectionString = builder.Configuration.GetConnectionString("Default"); // تم التعديل لتطابق appsettings
if (string.IsNullOrEmpty(connectionString))
{
    throw new InvalidOperationException("Connection string 'Default' is not configured.");
}

builder.Services.AddInfrastructure(connectionString, builder.Configuration);
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(Explorer.Application.Regions.Queries.GetAllRegionsQuery).Assembly));
builder.Services.AddControllers();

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

// ==================== 2. حماية الـ Identity Seed أثناء الـ Migration ====================
// إذا كان السيرفر يشتغل بغرض التوليد (Design-time)، نتخطى الكود لعدم ضرب الداتابيس
if (!app.Environment.IsDevelopment() || !args.Contains("--ef-design-time"))
{
    try
    {
        using (var scope = app.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<ExplorerDbContext>();
            
            // استدعاء الـ UserManager المحدث بالكائن الجديد والـ RoleManager لإدارة الرولز الثلاثة
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            
            // تشغيل الـ Seed وتمرير الخدمات المحدثة
            await DbIdentityInitializer.EnsureAdminUserAsync(userManager, roleManager);
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Error during database initialization: {ex.Message}");
    }
}

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseCors("AllowAllOrigins");
    app.MapScalarApiReference();
}
else
{
    app.UseHttpsRedirection();
    var clientDist = Path.Combine(app.Environment.ContentRootPath, "..", "..", "dist", "public");
    if (!Directory.Exists(clientDist))
    {
        throw new DirectoryNotFoundException($"Unable to find the client build output at {clientDist}. Build the frontend first.");
    }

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
}

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

if (!app.Environment.IsDevelopment())
{
    app.MapFallback(async context =>
    {
        var clientDist = Path.Combine(app.Environment.ContentRootPath, "..", "..", "dist", "public");
        var indexPath = Path.Combine(clientDist, "index.html");
        context.Response.ContentType = "text/html";
        await context.Response.SendFileAsync(indexPath);
    });
}

app.Run();