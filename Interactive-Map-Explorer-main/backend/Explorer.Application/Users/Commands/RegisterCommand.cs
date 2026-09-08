using Explorer.Domain.Users.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Application.Users.Commands;

public record RegisterCommand(
    string Email,
    string Password,
    string FullName,
    string? UserRole
) : IRequest<RegisterResultDto>;

public record RegisterResultDto(bool IsSuccess, string? UserId, IEnumerable<string>? Errors);

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, RegisterResultDto>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public RegisterCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<RegisterResultDto> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var role = string.IsNullOrWhiteSpace(request.UserRole) ? ApplicationRoles.User : request.UserRole;

        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            FullName = request.FullName,
            UserRole = role
        };

        var result = await _userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
        {
            return new RegisterResultDto(false, null, result.Errors.Select(e => e.Description));
        }

        // إضافة المستخدم للـ Role الخاص بـ Identity أيضاً
        await _userManager.AddToRoleAsync(user, role);

        return new RegisterResultDto(true, user.Id, null);
    }
}   