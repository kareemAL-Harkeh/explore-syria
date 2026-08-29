using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class CityRepository : ICityRepository
{
    private readonly ExplorerDbContext _context;

    public CityRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<City>> GetAllAsync()
    {
        return await _context.Cities
            .Include(c => c.Region)
            .Include(c => c.Places)
            .ToListAsync();
    }

    public async Task<City?> GetByIdAsync(string id)
    {
        return await _context.Cities
            .Include(c => c.Region)
            .Include(c => c.Places)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IEnumerable<City>> GetByRegionIdAsync(string regionId)
    {
        return await _context.Cities
            .Where(c => c.RegionId == regionId)
            .Include(c => c.Region)
            .Include(c => c.Places)
            .ToListAsync();
    }

    public async Task AddAsync(City city)
    {
        _context.Cities.Add(city);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(City city)
    {
        _context.Cities.Update(city);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(string id)
    {
        var city = await _context.Cities.FindAsync(id);
        if (city is not null)
        {
            _context.Cities.Remove(city);
            await _context.SaveChangesAsync();
        }
    }
}
