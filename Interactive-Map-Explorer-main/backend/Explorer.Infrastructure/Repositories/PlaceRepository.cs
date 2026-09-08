using Explorer.Domain.Places.Entities;
using Explorer.Domain.Places.Repositories;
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

    public async Task<IReadOnlyList<Place>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Places
            .AsNoTracking()
            .Include(p => p.City)
            .ThenInclude(c => c!.Region)
            .ToListAsync(cancellationToken);
    }

    public async Task<Place?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.Places
            .Include(p => p.City)
            .ThenInclude(c => c!.Region)
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<Place>> GetByCityIdAsync(string cityId, CancellationToken cancellationToken = default)
    {
        return await _context.Places
            .AsNoTracking()
            .Where(p => p.CityId == cityId)
            .Include(p => p.City)
            .ThenInclude(c => c!.Region)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(Place place, CancellationToken cancellationToken = default)
    {
        await _context.Places.AddAsync(place, cancellationToken);
    }

    public void Update(Place place)
    {
        _context.Places.Update(place);
    }

    public void Delete(Place place)
    {
        _context.Places.Remove(place);
    }
}