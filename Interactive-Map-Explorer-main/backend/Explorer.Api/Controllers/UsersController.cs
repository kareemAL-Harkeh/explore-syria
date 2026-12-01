using System.Security.Claims;
using Explorer.Application.Common.Interfaces;
using Explorer.Application.Users.Queries;
using Explorer.Application.Users.Commands;
using Explorer.Domain.Users.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;

    public UsersController(IMediator mediator, UserManager<ApplicationUser> userManager, ITokenService tokenService)
    {
        _mediator = mediator;
        _userManager = userManager;
        _tokenService = tokenService;
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id, CancellationToken cancellationToken)
    {
        if (string.Equals(id, "me", StringComparison.OrdinalIgnoreCase))
        {
            id = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        }

        if (string.IsNullOrWhiteSpace(id))
        {
            return BadRequest(new { message = "User id is required." });
        }

        var user = await _mediator.Send(new GetUserByIdQuery(id), cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        // Other people's profiles are visible (influencer pages), but their e-mail address is private.
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole(ApplicationRoles.Admin);
        if (!isAdmin && !string.Equals(currentUserId, user.Id, StringComparison.Ordinal))
        {
            user = user with { Email = string.Empty };
        }

        return Ok(user);
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateProfile(string id, [FromBody] UpdateProfileRequest request, CancellationToken cancellationToken)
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
        var isAdmin = User.IsInRole(ApplicationRoles.Admin);

        if (!isAdmin && !string.Equals(currentUserId, id, StringComparison.Ordinal))
        {
            return Forbid();
        }

        var command = new UpdateUserProfileCommand(id, request.FullName, request.Address, request.Email);
        var updatedUser = await _mediator.Send(command, cancellationToken);

        if (updatedUser is null)
        {
            return NotFound(new { message = "User not found or update failed." });
        }

        // When you edit your OWN profile, hand back a fresh token so the name / e-mail inside it are current.
        string? token = null;
        if (string.Equals(currentUserId, updatedUser.Id, StringComparison.Ordinal))
        {
            var freshUser = await _userManager.FindByIdAsync(updatedUser.Id);
            if (freshUser is not null)
            {
                token = await _tokenService.GenerateJwtTokenAsync(freshUser);
            }
        }

        return Ok(new
        {
            updatedUser.Id,
            updatedUser.Email,
            updatedUser.FullName,
            updatedUser.UserRole,
            updatedUser.CreatedAt,
            token
        });
    }
}

public record UpdateProfileRequest(string? FullName, string? Address, string? Email);