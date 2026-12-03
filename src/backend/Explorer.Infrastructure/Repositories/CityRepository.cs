using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Cities.Repositories;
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

    public async Task<IReadOnlyList<City>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Cities
            .AsNoTracking()
            .Include(c => c.Region)
            .Include(c => c.Places)
            .ToListAsync(cancellationToken);
    }

    public async Task<City?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.Cities
            .Include(c => c.Region)
            .Include(c => c.Places)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<City>> GetByRegionIdAsync(string regionId, CancellationToken cancellationToken = default)
    {
        return await _context.Cities
            .AsNoTracking()
            .Where(c => c.RegionId == regionId)
            .Include(c => c.Region)
            .Include(c => c.Places)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(City city, CancellationToken cancellationToken = default)
    {
        await _context.Cities.AddAsync(city, cancellationToken);
    }

    public void Update(City city)
    {
        _context.Cities.Update(city);
    }

    public void Delete(City city)
    {
        _context.Cities.Remove(city);
    }
}