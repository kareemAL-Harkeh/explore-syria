using Explorer.Domain.Places.Entities;
using Explorer.Domain.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class PlaceRepository : IPlaceRepository
{
    private readonly ExplorerDbContext _context;

    public PlaceRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Place>> GetAllAsync()
    {
        return await _context.Places
            .Include(p => p.Region)
            .ToListAsync();
    }

    public async Task<Place?> GetByIdAsync(string id)
    {
        return await _context.Places
            .Include(p => p.Region)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<Place>> GetByRegionIdAsync(string regionId)
    {
        return await _context.Places
            .Where(p => p.RegionId == regionId)
            .Include(p => p.Region)
            .ToListAsync();
    }

    public async Task AddAsync(Place place)
    {
        _context.Places.Add(place);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(Place place)
    {
        _context.Places.Update(place);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(string id)
    {
        var place = await _context.Places.FindAsync(id);
        if (place is not null)
        {
            _context.Places.Remove(place);
            await _context.SaveChangesAsync();
        }
    }
}
