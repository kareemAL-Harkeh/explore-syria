using Explorer.Application.Users.Queries;
using Explorer.Domain.Users.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Application.Users.Commands;

public record UpdateUserProfileCommand(
    string UserId,
    string? FullName,
    string? Address,
    string? Email
) : IRequest<UserDto?>;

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

        if (!string.IsNullOrWhiteSpace(request.FullName)) user.FullName = request.FullName;
        if (!string.IsNullOrWhiteSpace(request.Address)) user.Address = request.Address;

        if (!string.IsNullOrWhiteSpace(request.Email) && request.Email != user.Email)
        {
            var setEmailResult = await _userManager.SetEmailAsync(user, request.Email);
            if (!setEmailResult.Succeeded) return null;

            await _userManager.SetUserNameAsync(user, request.Email);
        }

        await _userManager.UpdateAsync(user);

        return new UserDto(
            user.Id,
            user.Email!,
            user.FullName,
            user.UserRole,
            user.CreatedAt
        );
    }
}