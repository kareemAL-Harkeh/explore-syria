using System.Security.Claims;
using Explorer.Application.Common.Interfaces;
using Explorer.Application.Users.Commands;
using Explorer.Application.Users.Queries;
using Explorer.Domain.Social.Entities;
using Explorer.Domain.Users.Entities;
using Explorer.Infrastructure.Data;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Explorer.Infrastructure.Services;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ExplorerDbContext _db;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;
    private readonly JwtOptions _jwtOptions;
    private readonly IWebHostEnvironment _environment;
    private readonly NotificationService _notifications;

    public UsersController(IMediator mediator, ExplorerDbContext db, UserManager<ApplicationUser> userManager,
        ITokenService tokenService, JwtOptions jwtOptions, IWebHostEnvironment environment,
        NotificationService notifications)
    {
        _notifications = notifications;
        _mediator = mediator;
        _db = db;
        _userManager = userManager;
        _tokenService = tokenService;
        _jwtOptions = jwtOptions;
        _environment = environment;
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id, CancellationToken cancellationToken)
    {
        if (string.Equals(id, "me", StringComparison.OrdinalIgnoreCase))
            id = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        if (string.IsNullOrWhiteSpace(id)) return BadRequest(new { message = "User id is required." });

        var user = await _mediator.Send(new GetUserByIdQuery(id), cancellationToken);
        if (user is null) return NotFound(new { message = "User not found." });

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!User.IsInRole(ApplicationRoles.Admin) && !string.Equals(currentUserId, user.Id, StringComparison.Ordinal))
            user = user with { Email = string.Empty, Address = null };
        return Ok(user);
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateProfile(string id, [FromBody] UpdateProfileRequest request, CancellationToken cancellationToken)
    {
        if (string.Equals(id, "me", StringComparison.OrdinalIgnoreCase))
            id = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        if (string.IsNullOrWhiteSpace(id)) return BadRequest(new { message = "User id is required." });

        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!User.IsInRole(ApplicationRoles.Admin) && !string.Equals(currentUserId, id, StringComparison.Ordinal))
            return Forbid();

        var updatedUser = await _mediator.Send(new UpdateUserProfileCommand(id, request.FullName, request.Address, request.Email), cancellationToken);
        if (updatedUser is null) return NotFound(new { message = "User not found or update failed." });

        // Refresh the HttpOnly JWT cookie when the signed-in user changes their name/email claims.
        if (string.Equals(currentUserId, updatedUser.Id, StringComparison.Ordinal))
        {
            var freshUser = await _userManager.FindByIdAsync(updatedUser.Id);
            if (freshUser is not null)
            {
                var token = await _tokenService.GenerateJwtTokenAsync(freshUser);
                Response.Cookies.Append("explore_syria_auth", token, new CookieOptions
                {
                    HttpOnly = true,
                    Secure = !_environment.IsDevelopment(),
                    SameSite = SameSiteMode.Lax,
                    Path = "/",
                    Expires = DateTimeOffset.UtcNow.AddMinutes(_jwtOptions.ExpiryMinutes),
                    IsEssential = true
                });
            }
        }

        return Ok(new { updatedUser.Id, updatedUser.Email, updatedUser.FullName, updatedUser.UserRole, updatedUser.CreatedAt });
    }

    [HttpGet("{id}/follow")]
    public async Task<IActionResult> GetFollowStatus(string id, CancellationToken cancellationToken)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        if (await _userManager.FindByIdAsync(id) is null) return NotFound(new { message = "User not found." });
        var isFollowing = await _db.UserFollows.AnyAsync(x => x.FollowerId == currentUserId && x.FollowedId == id, cancellationToken);
        var followers = await _db.UserFollows.CountAsync(x => x.FollowedId == id, cancellationToken);
        var following = await _db.UserFollows.CountAsync(x => x.FollowerId == id, cancellationToken);
        return Ok(new { isFollowing, followers, following });
    }

    [HttpPost("{id}/follow")]
    public async Task<IActionResult> Follow(string id, CancellationToken cancellationToken)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        if (currentUserId == id) return BadRequest(new { message = "You cannot follow yourself." });
        if (await _userManager.FindByIdAsync(id) is null) return NotFound(new { message = "User not found." });
        var exists = await _db.UserFollows.AnyAsync(x => x.FollowerId == currentUserId && x.FollowedId == id, cancellationToken);
        if (!exists)
        {
            _db.UserFollows.Add(new UserFollow(currentUserId, id));
            await _db.SaveChangesAsync(cancellationToken);

            var actorName = User.FindFirstValue("FullName") ?? User.FindFirstValue(ClaimTypes.Name) ?? "مستخدم مستكشف";
            await _notifications.NotifyFollowedAsync(id, currentUserId, actorName, cancellationToken);
        }
        var count = await _db.UserFollows.CountAsync(x => x.FollowedId == id, cancellationToken);
        return Ok(new { isFollowing = true, followers = count });
    }

    [HttpDelete("{id}/follow")]
    public async Task<IActionResult> Unfollow(string id, CancellationToken cancellationToken)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var follow = await _db.UserFollows.FirstOrDefaultAsync(x => x.FollowerId == currentUserId && x.FollowedId == id, cancellationToken);
        if (follow is not null)
        {
            _db.UserFollows.Remove(follow);
            await _db.SaveChangesAsync(cancellationToken);
        }
        var count = await _db.UserFollows.CountAsync(x => x.FollowedId == id, cancellationToken);
        return Ok(new { isFollowing = false, followers = count });
    }
}

public record UpdateProfileRequest(string? FullName, string? Address, string? Email);
