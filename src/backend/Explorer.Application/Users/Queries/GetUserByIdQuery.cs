using Explorer.Domain.Users.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace Explorer.Application.Users.Queries;

public record GetUserByIdQuery(string Id) : IRequest<UserDto?>;

public class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, UserDto?>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public GetUserByIdQueryHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<UserDto?> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id);
        if (user is null) return null;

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