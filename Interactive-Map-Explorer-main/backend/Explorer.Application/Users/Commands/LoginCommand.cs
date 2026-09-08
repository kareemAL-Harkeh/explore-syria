using Explorer.Application.Common.Interfaces;
using Explorer.Domain.Users.Entities;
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

public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginResultDto>
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;

    public LoginCommandHandler(UserManager<ApplicationUser> userManager, ITokenService tokenService)
    {
        _userManager = userManager;
        _tokenService = tokenService;
    }

    public async Task<LoginResultDto> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null)
        {
            return new LoginResultDto(false, null, null, null, null, "اسم المستخدم أو كلمة المرور غير صحيحة.");
        }

        var isPasswordValid = await _userManager.CheckPasswordAsync(user, request.Password);
        if (!isPasswordValid)
        {
            return new LoginResultDto(false, null, null, null, null, "اسم المستخدم أو كلمة المرور غير صحيحة.");
        }

        var token = await _tokenService.GenerateJwtTokenAsync(user);

        return new LoginResultDto(
            true, 
            token, 
            user.Id, 
            user.FullName, 
            user.UserRole, 
            null
        );
    }
}