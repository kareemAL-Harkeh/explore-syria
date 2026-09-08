using Explorer.Domain.Users.Entities;
using Explorer.Domain.Users.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly ExplorerDbContext _context;

    public UserRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<ApplicationUser>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .AsNoTracking()
            .OrderBy(u => u.UserName)
            .ToListAsync(cancellationToken);
    }

    public async Task<ApplicationUser?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
    }

    public async Task<ApplicationUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = email.ToUpperInvariant();
        return await _context.Users
            .FirstOrDefaultAsync(u => u.NormalizedEmail == normalizedEmail, cancellationToken);
    }
}