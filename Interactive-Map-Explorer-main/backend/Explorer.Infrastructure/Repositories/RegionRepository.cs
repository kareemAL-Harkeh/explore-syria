using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Repositories;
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

    public async Task<IEnumerable<Region>> GetAllAsync()
    {
        return await _context.Regions
            .Include(r => r.Places)
            .ToListAsync();
    }

    public async Task<Region?> GetByIdAsync(string id)
    {
        return await _context.Regions
            .Include(r => r.Places)
            .FirstOrDefaultAsync(r => r.Id == id);
    }

    public async Task AddAsync(Region region)
    {
        _context.Regions.Add(region);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Region region)
    {
        _context.Regions.Update(region);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(string id)
    {
        var region = await _context.Regions.FindAsync(id);
        if (region is not null)
        {
            _context.Regions.Remove(region);
            await _context.SaveChangesAsync();
        }
    }
}
