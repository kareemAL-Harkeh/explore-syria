// Explorer.Domain/Entities/ApplicationUser.cs
using Microsoft.AspNetCore.Identity;

namespace Explorer.Domain.Users.Entities;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public string Address { get; set; } = string.Empty;
    public string UserRole { get; set; } = ApplicationRoles.User; // الديفولت
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public static class ApplicationRoles
{
    public const string Admin = "Admin";
    public const string User = "User";
    public const string Influencer = "Influencer";

    public static readonly List<string> AllRoles = [Admin, User, Influencer];
}