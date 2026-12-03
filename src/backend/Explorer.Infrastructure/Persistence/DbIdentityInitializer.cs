using Explorer.Domain.Users.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Explorer.Infrastructure.Persistence;

public static class DbIdentityInitializer
{
    // Used ONLY in Development when AdminSeed:* is not configured. Never created in production.
    private const string DevAdminEmail = "admin@interactive-map.local";
    private const string DevAdminPassword = "Admin123!";

    public static async Task EnsureAdminUserAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        IConfiguration configuration,
        bool isDevelopment,
        ILogger logger)
    {
        // 1. System roles (always).
        foreach (var roleName in ApplicationRoles.AllRoles)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole(roleName));
            }
        }

        // 2. First admin account.
        //    Production: set AdminSeed__Email and AdminSeed__Password (env vars / secret store).
        //    Development: falls back to a well-known local account.
        var adminEmail = configuration["AdminSeed:Email"];
        var adminPassword = configuration["AdminSeed:Password"];

        if (string.IsNullOrWhiteSpace(adminEmail) || string.IsNullOrWhiteSpace(adminPassword))
        {
            if (!isDevelopment)
            {
                logger.LogWarning(
                    "AdminSeed:Email / AdminSeed:Password are not configured - no admin account was created.");
                return;
            }

            adminEmail = DevAdminEmail;
            adminPassword = DevAdminPassword;
        }

        var existingUser = await userManager.FindByNameAsync(adminEmail);
        if (existingUser is not null) return;

        var adminUser = new ApplicationUser
        {
            UserName = adminEmail,
            Email = adminEmail,
            EmailConfirmed = true,
            FullName = "System Administrator",
            Address = "Damascus, Syria",
            DateOfBirth = new DateTime(1990, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            UserRole = ApplicationRoles.Admin,
            CreatedAt = DateTime.UtcNow
        };

        var createResult = await userManager.CreateAsync(adminUser, adminPassword);
        if (createResult.Succeeded)
        {
            await userManager.AddToRoleAsync(adminUser, ApplicationRoles.Admin);
            logger.LogInformation("Admin account '{Email}' was created.", adminEmail);
        }
        else
        {
            var errors = string.Join("; ", createResult.Errors.Select(e => e.Description));
            logger.LogWarning("Unable to create admin user: {Errors}", errors);
        }
    }
}
