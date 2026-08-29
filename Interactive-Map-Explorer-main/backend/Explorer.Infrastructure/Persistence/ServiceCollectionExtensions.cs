// Explorer.Infrastructure.Persistence/ServiceCollectionExtensions.cs
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Explorer.Infrastructure.Data;
using Explorer.Domain.Repositories;
using Explorer.Infrastructure.Repositories;
using Explorer.Domain.Users.Entities;
using Explorer.Domain.Posts.Repositories;
using Explorer.Infrastructure.Data.Repositories;
using Microsoft.Extensions.Logging; // 🌟 السطر المطلوب لحل المشكلة
namespace Explorer.Infrastructure.Persistence;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString, IConfiguration configuration)
    {
        services.AddDbContext<ExplorerDbContext>(options =>
            options.UseNpgsql(connectionString, b => b.MigrationsAssembly("Explorer.Infrastructure"))
            .LogTo(Console.WriteLine, LogLevel.Information) // 🌟 يطبع كل استعلام SQL بالـ Console
           .EnableSensitiveDataLogging() // 🌟 يطبع القيم الحقيقية للمتغيرات (مثل الـ IDs والنصوص)
           .EnableDetailedErrors());
        

        // تم استبدال IdentityUser بـ ApplicationUser لربط الحقول الموسعة والرولز المخصصة بـ EF Core
        services.AddIdentity<ApplicationUser, IdentityRole>(options =>
        {
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = false;
            options.Password.RequireUppercase = false;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequiredLength = 6;
        })
        .AddEntityFrameworkStores<ExplorerDbContext>()
        .AddDefaultTokenProviders();

        var jwtSettings = configuration.GetSection("Jwt");
        var key = jwtSettings.GetValue<string>("Key") ?? throw new InvalidOperationException("Jwt:Key is required.");

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.RequireHttpsMetadata = false;
            options.SaveToken = true;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtSettings.GetValue<string>("Issuer"),
                ValidAudience = jwtSettings.GetValue<string>("Audience"),
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            };
        });

        services.AddAuthorization();
        services.AddScoped<IRegionRepository, RegionRepository>();
        services.AddScoped<ICityRepository, CityRepository>();
        services.AddScoped<IPlaceRepository, PlaceRepository>();
        services.AddScoped<IPostRepository, PostRepository>();
        services.AddScoped<IUserRepository, UserRepository>();

        return services;
    }
}