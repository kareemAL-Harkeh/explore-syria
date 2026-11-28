using System.Text;
using Explorer.Domain.CarRentals.Repositories;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Hotels.Repositories;
using Explorer.Domain.Places.Repositories;
using Explorer.Domain.Posts.Repositories;
using Explorer.Domain.Regions.Repositories;
using Explorer.Domain.Users.Repositories;
using Explorer.Domain.Users.Entities;
using Explorer.Infrastructure.Data;
using Explorer.Infrastructure.Repositories;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Explorer.Application.Common.Interfaces;
using Explorer.Infrastructure.Services;

namespace Explorer.Infrastructure.Persistence;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString, IConfiguration configuration)
    {
        services.AddDbContext<ExplorerDbContext>(options =>
            options.UseNpgsql(connectionString, b => b.MigrationsAssembly("Explorer.Infrastructure"))
                   .LogTo(Console.WriteLine, LogLevel.Information)
                   .EnableSensitiveDataLogging()
                   .EnableDetailedErrors());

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

        // 🌟 Unit of Work Registration
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        // 🌟 Repositories Registration
        services.AddScoped<IRegionRepository, RegionRepository>();
        services.AddScoped<ICityRepository, CityRepository>();
        services.AddScoped<IPlaceRepository, PlaceRepository>();
        services.AddScoped<IHotelRepository, HotelRepository>();
        services.AddScoped<ICarRentalRepository, CarRentalRepository>();
        services.AddScoped<IPostRepository, PostRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        // داخل ميثود AddInfrastructure
        services.AddScoped<ITokenService, TokenService>();

        return services;
    }
}