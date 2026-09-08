using Explorer.Domain.Users.Entities;

namespace Explorer.Application.Common.Interfaces;

public interface ITokenService
{
    Task<string> GenerateJwtTokenAsync(ApplicationUser user);
}