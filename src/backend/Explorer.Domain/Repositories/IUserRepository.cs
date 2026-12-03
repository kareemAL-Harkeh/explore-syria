using Explorer.Domain.Users.Entities;

namespace Explorer.Domain.Users.Repositories;

/// <summary>
/// Domain interface for ApplicationUser read-operations.
/// Write operations and authentication lifecycle should be handled via Identity's UserManager.
/// </summary>
public interface IUserRepository
{
    Task<IReadOnlyList<ApplicationUser>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<ApplicationUser?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<ApplicationUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
}