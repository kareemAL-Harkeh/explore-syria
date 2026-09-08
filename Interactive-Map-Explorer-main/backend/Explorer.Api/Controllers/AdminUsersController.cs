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

        return Ok(new UserManagementDto(
            user.Id,
            user.UserName ?? string.Empty,
            user.FullName,
            user.Email ?? string.Empty,
            user.Address,
            string.IsNullOrWhiteSpace(user.UserRole) ? ApplicationRoles.User : user.UserRole,
            user.CreatedAt
        ));
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateProfile(string id, [FromBody] UpdateProfileRequest request)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        if (!string.IsNullOrWhiteSpace(request.FullName)) user.FullName = request.FullName;
        if (!string.IsNullOrWhiteSpace(request.Address)) user.Address = request.Address;

        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            user.Email = request.Email;
            user.UserName = request.Email;
            user.NormalizedUserName = request.Email.ToUpperInvariant();
            user.NormalizedEmail = request.Email.ToUpperInvariant();
        }

        await _userManager.UpdateAsync(user);

        return Ok(new UserManagementDto(
            user.Id,
            user.UserName ?? string.Empty,
            user.FullName,
            user.Email ?? string.Empty,
            user.Address,
            string.IsNullOrWhiteSpace(user.UserRole) ? ApplicationRoles.User : user.UserRole,
            user.CreatedAt
        ));
    }

    [HttpPatch("{id}/role")]
    public async Task<IActionResult> UpdateRole(string id, [FromBody] UpdateUserRoleRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Role))
        {
            return BadRequest(new { message = "Role is required." });
        }

        var normalizedRole = request.Role.Trim();
        if (!ApplicationRoles.AllRoles.Contains(normalizedRole, StringComparer.OrdinalIgnoreCase))
        {
            return BadRequest(new { message = "Unsupported role." });
        }

        var user = await _userManager.FindByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        await _userManager.RemoveFromRolesAsync(user, currentRoles);
        await _userManager.AddToRoleAsync(user, normalizedRole);

        user.UserRole = normalizedRole;
        await _userManager.UpdateAsync(user);

        return Ok(new { id = user.Id, role = normalizedRole });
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

        var result = await _userManager.DeleteAsync(user);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = string.Join("; ", result.Errors.Select(e => e.Description)) });
        }

        return NoContent();
    }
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