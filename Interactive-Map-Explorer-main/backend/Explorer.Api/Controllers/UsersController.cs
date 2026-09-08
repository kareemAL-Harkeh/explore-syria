using System.Security.Claims;
using Explorer.Application.Users.Queries;
using Explorer.Application.Users.Commands;
using Explorer.Domain.Users.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;

    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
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
        var currentUserRole = User.FindFirstValue(ClaimTypes.Role);
        var isAdmin = string.Equals(currentUserRole, ApplicationRoles.Admin, StringComparison.OrdinalIgnoreCase);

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

        return Ok(updatedUser);
    }
}

public record UpdateProfileRequest(string? FullName, string? Address, string? Email);