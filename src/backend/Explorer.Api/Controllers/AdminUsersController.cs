using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Explorer.Domain.Users.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = "Admin")]
public class AdminUsersController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;

    public AdminUsersController(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    [HttpGet]
    public async Task<IActionResult> GetUsers(CancellationToken cancellationToken)
    {
        var users = await _userManager.Users
            .AsNoTracking()
            .OrderBy(u => u.UserName)
            .Select(user => new UserManagementDto(
                user.Id,
                user.UserName ?? string.Empty,
                user.FullName,
                user.Email ?? string.Empty,
                user.Address,
                string.IsNullOrWhiteSpace(user.UserRole) ? ApplicationRoles.User : user.UserRole,
                user.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        return Ok(users);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        return Ok(ToDto(user));
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateProfile(string id, [FromBody] UpdateProfileRequest request)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        // Same rules as UpdateUserProfileCommandValidator (this endpoint talks to UserManager directly).
        if (request.FullName?.Trim().Length > 150)
            return BadRequest(new { message = "الاسم الكامل يجب ألا يتجاوز 150 حرفاً." });
        if (request.Address?.Trim().Length > 250)
            return BadRequest(new { message = "العنوان يجب ألا يتجاوز 250 حرفاً." });
        if (!string.IsNullOrWhiteSpace(request.Email) &&
            (request.Email.Trim().Length > 256 || !new EmailAddressAttribute().IsValid(request.Email.Trim())))
            return BadRequest(new { message = "صيغة البريد الإلكتروني غير صحيحة." });

        if (!string.IsNullOrWhiteSpace(request.FullName)) user.FullName = request.FullName.Trim();
        if (!string.IsNullOrWhiteSpace(request.Address)) user.Address = request.Address.Trim();

        if (!string.IsNullOrWhiteSpace(request.Email) &&
            !string.Equals(request.Email.Trim(), user.Email, StringComparison.OrdinalIgnoreCase))
        {
            var newEmail = request.Email.Trim();

            var existing = await _userManager.FindByEmailAsync(newEmail);
            if (existing is not null && existing.Id != user.Id)
            {
                return Conflict(new { message = "البريد الإلكتروني مستخدم مسبقاً." });
            }

            var emailResult = await _userManager.SetEmailAsync(user, newEmail);
            if (!emailResult.Succeeded) return BadRequest(new { message = Describe(emailResult) });

            var userNameResult = await _userManager.SetUserNameAsync(user, newEmail);
            if (!userNameResult.Succeeded) return BadRequest(new { message = Describe(userNameResult) });
        }

        var updateResult = await _userManager.UpdateAsync(user);
        if (!updateResult.Succeeded) return BadRequest(new { message = Describe(updateResult) });

        return Ok(ToDto(user));
    }

    [HttpPatch("{id}/role")]
    public async Task<IActionResult> UpdateRole(string id, [FromBody] UpdateUserRoleRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Role))
        {
            return BadRequest(new { message = "Role is required." });
        }

        // Canonical spelling ("Admin", not "admin"): [Authorize(Roles=...)] is case-sensitive.
        var role = ApplicationRoles.AllRoles.FirstOrDefault(r =>
            string.Equals(r, request.Role.Trim(), StringComparison.OrdinalIgnoreCase));
        if (role is null)
        {
            return BadRequest(new { message = "Unsupported role." });
        }

        var user = await _userManager.FindByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (currentUserId == id && !string.Equals(user.UserRole, role, StringComparison.Ordinal))
        {
            return BadRequest(new { message = "لا يمكنك تغيير دورك بنفسك." });
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        var isTargetAdmin = string.Equals(user.UserRole, ApplicationRoles.Admin, StringComparison.Ordinal)
                            || currentRoles.Contains(ApplicationRoles.Admin);

        if (isTargetAdmin && role != ApplicationRoles.Admin && !await HasAnotherAdminAsync(user.Id))
        {
            return BadRequest(new { message = "لا يمكن إزالة آخر مسؤول في النظام." });
        }

        if (currentRoles.Count > 0)
        {
            var removeResult = await _userManager.RemoveFromRolesAsync(user, currentRoles);
            if (!removeResult.Succeeded) return BadRequest(new { message = Describe(removeResult) });
        }

        var addResult = await _userManager.AddToRoleAsync(user, role);
        if (!addResult.Succeeded) return BadRequest(new { message = Describe(addResult) });

        user.UserRole = role;
        var updateResult = await _userManager.UpdateAsync(user);
        if (!updateResult.Succeeded) return BadRequest(new { message = Describe(updateResult) });

        return Ok(new { id = user.Id, role });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (currentUserId == id)
        {
            return BadRequest(new { message = "You cannot delete your own account." });
        }

        var user = await _userManager.FindByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        var isTargetAdmin = string.Equals(user.UserRole, ApplicationRoles.Admin, StringComparison.Ordinal)
                            || await _userManager.IsInRoleAsync(user, ApplicationRoles.Admin);

        if (isTargetAdmin && !await HasAnotherAdminAsync(user.Id))
        {
            return BadRequest(new { message = "لا يمكن حذف آخر مسؤول في النظام." });
        }

        var result = await _userManager.DeleteAsync(user);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = Describe(result) });
        }

        return NoContent();
    }

    private async Task<bool> HasAnotherAdminAsync(string excludingUserId)
    {
        var admins = await _userManager.GetUsersInRoleAsync(ApplicationRoles.Admin);
        return admins.Any(a => a.Id != excludingUserId);
    }

    private static string Describe(IdentityResult result) =>
        string.Join(" ", result.Errors.Select(e => e.Description));

    private static UserManagementDto ToDto(ApplicationUser user) => new(
        user.Id,
        user.UserName ?? string.Empty,
        user.FullName,
        user.Email ?? string.Empty,
        user.Address,
        string.IsNullOrWhiteSpace(user.UserRole) ? ApplicationRoles.User : user.UserRole,
        user.CreatedAt
    );
}

public record UpdateUserRoleRequest(string Role);
public record UserManagementDto(
    string Id,
    string Username,
    string FullName,
    string Email,
    string Address,
    string Role,
    DateTime CreatedAt
);
