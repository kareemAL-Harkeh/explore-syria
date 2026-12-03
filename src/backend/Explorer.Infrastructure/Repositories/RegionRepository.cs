using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Regions.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class RegionRepository : IRegionRepository
{
    private readonly ExplorerDbContext _context;

    public RegionRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<Region>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Regions
            .AsNoTracking()
            .Include(r => r.Cities)
            .ThenInclude(c => c.Places)
            .ToListAsync(cancellationToken);
    }

    public async Task<Region?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.Regions
            .Include(r => r.Cities)
            .ThenInclude(c => c.Places)
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
    }

    public async Task AddAsync(Region region, CancellationToken cancellationToken = default)
    {
        await _context.Regions.AddAsync(region, cancellationToken);
    }

    public void Update(Region region)
    {
        _context.Regions.Update(region);
    }

    public void Delete(Region region)
    {
        _context.Regions.Remove(region);
    }
}