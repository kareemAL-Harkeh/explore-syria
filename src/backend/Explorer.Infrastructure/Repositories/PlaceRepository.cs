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

    public async Task<(List<Place> Items, int TotalCount)> GetFilteredAsync(
        string? searchTerm,
        string? cityId,
        string? regionId,
        string? category,
        string? sortBy,
        bool sortDescending,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Places
            .AsNoTracking()
            .Include(p => p.City)
            .ThenInclude(c => c!.Region)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim();
            query = query.Where(p => p.Name.Contains(term) ||
                                     p.NameArabic.Contains(term) ||
                                     p.Description.Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(cityId))
            query = query.Where(p => p.CityId == cityId.Trim());

        if (!string.IsNullOrWhiteSpace(regionId))
            query = query.Where(p => p.City != null && p.City.RegionId == regionId.Trim());

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(p => p.Category == category.Trim());

        query = sortBy?.Trim().ToLowerInvariant() switch
        {
            "category" => sortDescending ? query.OrderByDescending(p => p.Category).ThenBy(p => p.Name)
                                         : query.OrderBy(p => p.Category).ThenBy(p => p.Name),
            _ => sortDescending ? query.OrderByDescending(p => p.Name).ThenBy(p => p.Id)
                                : query.OrderBy(p => p.Name).ThenBy(p => p.Id)
        };

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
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