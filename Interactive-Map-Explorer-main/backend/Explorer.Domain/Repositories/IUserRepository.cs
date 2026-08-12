using Explorer.Domain.Users.Entities;

namespace Explorer.Domain.Repositories;

public interface IUserRepository
{
    Task<IEnumerable<ApplicationUser>> GetAllAsync();
    Task<ApplicationUser?> GetByIdAsync(string id);
    Task<ApplicationUser?> GetByEmailAsync(string email);
    Task UpdateAsync(ApplicationUser user);
}
