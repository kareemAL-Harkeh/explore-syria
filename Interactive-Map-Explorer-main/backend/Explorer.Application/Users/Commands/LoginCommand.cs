using Explorer.Application.Common.Interfaces;
using Explorer.Domain.Users.Entities;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Application.Users.Commands;

public record LoginCommand(
    string Email,
    string Password
) : IRequest<LoginResultDto>;

public record LoginResultDto(
    bool IsSuccess,
    string? Token,
    string? UserId,
    string? FullName,
    string? Role,
    string? ErrorMessage
);

public class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    public LoginCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessage("البريد الإلكتروني مطلوب.").MaximumLength(256);
        RuleFor(x => x.Password).NotEmpty().WithMessage("كلمة المرور مطلوبة.").MaximumLength(100);
    }
}

public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginResultDto>
{
    private const string InvalidCredentials = "اسم المستخدم أو كلمة المرور غير صحيحة.";
    private const string LockedOut = "تم قفل الحساب مؤقتاً بسبب محاولات تسجيل دخول فاشلة كثيرة. حاول لاحقاً.";

    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;

    public LoginCommandHandler(UserManager<ApplicationUser> userManager, ITokenService tokenService)
    {
        _userManager = userManager;
        _tokenService = tokenService;
    }

    public async Task<LoginResultDto> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return Fail(InvalidCredentials);
        }

        if (await _userManager.IsLockedOutAsync(user))
        {
            return Fail(LockedOut);
        }

        if (!await _userManager.CheckPasswordAsync(user, request.Password))
        {
            // Counts the failure; after MaxFailedAccessAttempts the account is locked (see Identity options).
            await _userManager.AccessFailedAsync(user);
            return Fail(await _userManager.IsLockedOutAsync(user) ? LockedOut : InvalidCredentials);
        }

        await _userManager.ResetAccessFailedCountAsync(user);

        var token = await _tokenService.GenerateJwtTokenAsync(user);

        return new LoginResultDto(true, token, user.Id, user.FullName, user.UserRole, null);
    }

    private static LoginResultDto Fail(string message) =>
        new(false, null, null, null, null, message);
}
