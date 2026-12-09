using Explorer.Application.Users.Queries;
using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Users.Entities;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Application.Users.Commands;

public record UpdateUserProfileCommand(
    string UserId,
    string? FullName,
    string? Address,
    string? Email
) : IRequest<UserDto?>;

public class UpdateUserProfileCommandValidator : AbstractValidator<UpdateUserProfileCommand>
{
    public UpdateUserProfileCommandValidator()
    {
        RuleFor(x => x.UserId).NotEmpty();

        RuleFor(x => x.FullName)
            .MaximumLength(150).WithMessage("الاسم الكامل يجب ألا يتجاوز 150 حرفاً.");

        RuleFor(x => x.Address)
            .MaximumLength(250).WithMessage("العنوان يجب ألا يتجاوز 250 حرفاً.");

        RuleFor(x => x.Email)
            .EmailAddress().WithMessage("صيغة البريد الإلكتروني غير صحيحة.")
            .MaximumLength(256)
            .When(x => !string.IsNullOrWhiteSpace(x.Email));
    }
}

public class UpdateUserProfileCommandHandler : IRequestHandler<UpdateUserProfileCommand, UserDto?>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public UpdateUserProfileCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<UserDto?> Handle(UpdateUserProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.UserId);
        if (user is null) return null;

        if (!string.IsNullOrWhiteSpace(request.FullName)) user.FullName = request.FullName.Trim();
        if (!string.IsNullOrWhiteSpace(request.Address)) user.Address = request.Address.Trim();

        if (!string.IsNullOrWhiteSpace(request.Email) &&
            !string.Equals(request.Email.Trim(), user.Email, StringComparison.OrdinalIgnoreCase))
        {
            var newEmail = request.Email.Trim();

            var existing = await _userManager.FindByEmailAsync(newEmail);
            if (existing is not null && existing.Id != user.Id)
            {
                throw new BadRequestException("البريد الإلكتروني مستخدم مسبقاً.");
            }

            var setEmailResult = await _userManager.SetEmailAsync(user, newEmail);
            if (!setEmailResult.Succeeded)
            {
                throw new BadRequestException(string.Join(" ", setEmailResult.Errors.Select(e => e.Description)));
            }

            var setUserNameResult = await _userManager.SetUserNameAsync(user, newEmail);
            if (!setUserNameResult.Succeeded)
            {
                throw new BadRequestException(string.Join(" ", setUserNameResult.Errors.Select(e => e.Description)));
            }
        }

        var updateResult = await _userManager.UpdateAsync(user);
        if (!updateResult.Succeeded)
        {
            throw new BadRequestException(string.Join(" ", updateResult.Errors.Select(e => e.Description)));
        }

        return new UserDto(
            user.Id,
            user.Email!,
            user.FullName,
            user.UserRole,
            user.CreatedAt,
            user.Address
        );
    }
}
