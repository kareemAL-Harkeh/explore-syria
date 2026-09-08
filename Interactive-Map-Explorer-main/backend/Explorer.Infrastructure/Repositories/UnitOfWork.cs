using Explorer.Domain.Common.Interfaces;
using Explorer.Infrastructure.Data;

namespace Explorer.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ExplorerDbContext _context;

    public UnitOfWork(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.SaveChangesAsync(cancellationToken);
    }
}