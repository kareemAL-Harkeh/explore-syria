using System.Security.Claims;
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
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        string connectionString,
        IConfiguration configuration,
        bool isDevelopment = false)
    {
        services.AddDbContext<ExplorerDbContext>(options =>
        {
            options.UseNpgsql(connectionString, b => b.MigrationsAssembly("Explorer.Infrastructure"));

            // Verbose / sensitive logging prints SQL parameter values (emails, ...) - development only.
            if (isDevelopment)
            {
                options.LogTo(Console.WriteLine, LogLevel.Information)
                       .EnableSensitiveDataLogging()
                       .EnableDetailedErrors();
            }
        });

        services.AddIdentity<ApplicationUser, IdentityRole>(options =>
        {
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = false;
            options.Password.RequireUppercase = false;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequiredLength = 8;

            options.User.RequireUniqueEmail = true;

            // Brute-force protection: 5 wrong passwords => locked for 15 minutes.
            options.Lockout.AllowedForNewUsers = true;
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
        })
        .AddEntityFrameworkStores<ExplorerDbContext>()
        .AddDefaultTokenProviders();

        var jwt = JwtOptions.FromConfiguration(configuration, isDevelopment);
        services.AddSingleton(jwt);

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.RequireHttpsMetadata = !isDevelopment;
            options.SaveToken = false;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwt.Issuer,
                ValidAudience = jwt.Audience,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
                ClockSkew = TimeSpan.FromMinutes(1)
            };

            options.Events = new JwtBearerEvents
            {
                // The browser receives the JWT only in an HttpOnly cookie. Authorization: Bearer
                // remains supported for trusted non-browser clients during the transition.
                OnMessageReceived = context =>
                {
                    if (context.Request.Cookies.TryGetValue("explore_syria_auth", out var cookieToken)
                        && !string.IsNullOrWhiteSpace(cookieToken))
                    {
                        context.Token = cookieToken;
                    }
                    return Task.CompletedTask;
                },
                // Reject tokens of deleted users, locked-out users, and users whose role changed
                // after the token was issued (so demotions / deletions apply immediately).
                OnTokenValidated = async context =>
                {
                    var userManager = context.HttpContext.RequestServices
                        .GetRequiredService<UserManager<ApplicationUser>>();

                    var userId = context.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                    var tokenRole = context.Principal?.FindFirst(ClaimTypes.Role)?.Value;

                    var user = string.IsNullOrEmpty(userId) ? null : await userManager.FindByIdAsync(userId);

                    if (user is null
                        || !string.Equals(user.UserRole, tokenRole, StringComparison.Ordinal)
                        || await userManager.IsLockedOutAsync(user))
                    {
                        context.Fail("Token is no longer valid.");
                    }
                }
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
        services.AddScoped<NotificationService>();

        return services;
    }
}