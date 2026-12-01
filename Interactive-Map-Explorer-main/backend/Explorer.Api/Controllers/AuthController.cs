using System.Security.Claims;
using System.Security.Cryptography;
using Explorer.Application.Users.Commands;
using Explorer.Application.Users.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Explorer.Infrastructure.Services;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("auth")]
public class AuthController : ControllerBase
{
    private const string AuthCookieName = "explore_syria_auth";
    private readonly IMediator _mediator;
    private readonly IWebHostEnvironment _environment;
    private readonly JwtOptions _jwtOptions;

    public AuthController(IMediator mediator, IWebHostEnvironment environment, JwtOptions jwtOptions)
    {
        _mediator = mediator;
        _environment = environment;
        _jwtOptions = jwtOptions;
    }

    [HttpGet("csrf")]
    [AllowAnonymous]
    [DisableRateLimiting]
    public IActionResult GetCsrfToken()
    {
        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
            .TrimEnd('=').Replace('+', '-').Replace('/', '_');
        Response.Cookies.Append("XSRF-TOKEN", token, new CookieOptions
        {
            HttpOnly = false,
            Secure = !_environment.IsDevelopment(),
            SameSite = SameSiteMode.Strict,
            Path = "/",
            IsEssential = true
        });
        return NoContent();
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        if (!result.IsSuccess)
            return BadRequest(new { errors = result.Errors });

        return Ok(new { userId = result.UserId, message = "User registered successfully." });
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        if (!result.IsSuccess)
            return Unauthorized(new { message = result.ErrorMessage });

        Response.Cookies.Append(AuthCookieName, result.Token!, new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Path = "/",
            Expires = DateTimeOffset.UtcNow.AddMinutes(_jwtOptions.ExpiryMinutes),
            IsEssential = true
        });

        return Ok(new { userId = result.UserId, fullName = result.FullName, role = result.Role });
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public IActionResult Logout()
    {
        Response.Cookies.Delete(AuthCookieName, new CookieOptions
        {
            HttpOnly = true,
            Secure = !_environment.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Path = "/"
        });
        return NoContent();
    }

    [HttpGet("me")]
    [Authorize]
    [DisableRateLimiting]
    public async Task<IActionResult> Me(CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var user = await _mediator.Send(new GetUserByIdQuery(userId), cancellationToken);
        if (user is null) return NotFound();

        return Ok(user);
    }
}
