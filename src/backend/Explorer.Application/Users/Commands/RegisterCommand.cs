using Explorer.Domain.Users.Entities;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Application.Users.Commands;

// NOTE: there is intentionally NO role parameter. Public registration always creates a normal "User".
// Admin/Influencer roles can only be granted by an admin (PATCH api/admin/users/{id}/role).
public record RegisterCommand(
    string Email,
    string Password,
    string FullName
) : IRequest<RegisterResultDto>;

public record RegisterResultDto(bool IsSuccess, string? UserId, IEnumerable<string>? Errors);

public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("البريد الإلكتروني مطلوب.")
            .EmailAddress().WithMessage("صيغة البريد الإلكتروني غير صحيحة.")
            .MaximumLength(256).WithMessage("البريد الإلكتروني طويل جداً.");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("كلمة المرور مطلوبة.")
            .MinimumLength(8).WithMessage("كلمة المرور يجب ألا تقل عن 8 أحرف.")
            .MaximumLength(100).WithMessage("كلمة المرور طويلة جداً.");

        RuleFor(x => x.FullName)
            .NotEmpty().WithMessage("الاسم الكامل مطلوب.")
            .MaximumLength(150).WithMessage("الاسم الكامل يجب ألا يتجاوز 150 حرفاً.");
    }
}

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, RegisterResultDto>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public RegisterCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<RegisterResultDto> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim();

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            FullName = request.FullName.Trim(),
            UserRole = ApplicationRoles.User
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            return new RegisterResultDto(false, null, result.Errors.Select(e => e.Description));
        }

        var roleResult = await _userManager.AddToRoleAsync(user, ApplicationRoles.User);
        if (!roleResult.Succeeded)
        {
            // Do not leave a half-created account behind.
            await _userManager.DeleteAsync(user);
            return new RegisterResultDto(false, null, roleResult.Errors.Select(e => e.Description));
        }

        return new RegisterResultDto(true, user.Id, null);
    }
}
