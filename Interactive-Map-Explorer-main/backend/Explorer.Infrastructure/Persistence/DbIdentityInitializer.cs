// Explorer.Infrastructure.Persistence/DbIdentityInitializer.cs
using Explorer.Domain.Users.Entities;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Infrastructure.Persistence;

public static class DbIdentityInitializer
{
    public static async Task EnsureAdminUserAsync(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        // 1. إنشاء الـ Roles إذا لم تكن موجودة
        foreach (var roleName in ApplicationRoles.AllRoles)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole(roleName));
            }
        }

        // 2. إنشاء حساب الآدمن الافتراضي
        const string adminUsername = "admin@interactive-map.local";
        const string adminPassword = "Admin123!";

        var existingUser = await userManager.FindByNameAsync(adminUsername);
        if (existingUser is not null) return;

        var adminUser = new ApplicationUser
        {
            UserName = adminUsername,
            Email = adminUsername,
            EmailConfirmed = true,
            FullName = "System Administrator",
            Address = "Damascus, Syria",
            DateOfBirth = new DateTime(1990, 1, 1),
            UserRole = ApplicationRoles.Admin
        };

        var createResult = await userManager.CreateAsync(adminUser, adminPassword);
        if (createResult.Succeeded)
        {
            // ربط اليوزر برول الآدمن في جداول الـ Identity المتقاطعة
            await userManager.AddToRoleAsync(adminUser, ApplicationRoles.Admin);
        }
        else
        {
            var errors = string.Join("; ", createResult.Errors.Select(e => e.Description));
            Console.WriteLine($"Warning: Unable to create admin user: {errors}");
        }
    }
}