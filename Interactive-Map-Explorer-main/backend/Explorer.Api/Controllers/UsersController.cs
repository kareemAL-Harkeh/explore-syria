using System.Security.Claims;
using Explorer.Domain.Repositories;
using Explorer.Domain.Users.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IUserRepository _userRepository;

    public UsersController(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id)
    {
        if (string.Equals(id, "me", StringComparison.OrdinalIgnoreCase))
        {
            id = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        }

        if (string.IsNullOrWhiteSpace(id))
        {
            return BadRequest(new { message = "User id is required." });
        }

        var user = await _userRepository.GetByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        return Ok(new UserProfileDto
        {
            Id = user.Id,
            Username = user.UserName ?? string.Empty,
            FullName = user.FullName,
            Email = user.Email ?? string.Empty,
            Address = user.Address,
            Role = string.IsNullOrWhiteSpace(user.UserRole) ? ApplicationRoles.User : user.UserRole,
            CreatedAt = user.CreatedAt
        });
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateProfile(string id, [FromBody] UpdateProfileRequest request)
    {
        if (string.Equals(id, "me", StringComparison.OrdinalIgnoreCase))
        {
            id = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        }

        if (string.IsNullOrWhiteSpace(id))
        {
            return BadRequest(new { message = "User id is required." });
        }

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var currentUserRole = User.FindFirstValue(ClaimTypes.Role);
        var isAdmin = string.Equals(currentUserRole, ApplicationRoles.Admin, StringComparison.OrdinalIgnoreCase);

        if (!isAdmin && !string.Equals(currentUserId, id, StringComparison.Ordinal))
        {
            return Forbid();
        }

        var user = await _userRepository.GetByIdAsync(id);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        if (!string.IsNullOrWhiteSpace(request.FullName))
        {
            user.FullName = request.FullName;
        }

        if (!string.IsNullOrWhiteSpace(request.Address))
        {
            user.Address = request.Address;
        }

        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            user.Email = request.Email;
            user.UserName = request.Email;
            user.NormalizedUserName = request.Email.ToUpperInvariant();
            user.NormalizedEmail = request.Email.ToUpperInvariant();
        }

        await _userRepository.UpdateAsync(user);

        return Ok(new UserProfileDto
        {
            Id = user.Id,
            Username = user.UserName ?? string.Empty,
            FullName = user.FullName,
            Email = user.Email ?? string.Empty,
            Address = user.Address,
            Role = string.IsNullOrWhiteSpace(user.UserRole) ? ApplicationRoles.User : user.UserRole,
            CreatedAt = user.CreatedAt
        });
    }
}

public class UserProfileDto
{
    public string Id { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Role { get; set; } = ApplicationRoles.User;
    public DateTime CreatedAt { get; set; }
}
