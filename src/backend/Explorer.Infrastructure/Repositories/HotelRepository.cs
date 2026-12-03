using Explorer.Domain.Hotels.Entities;
using Explorer.Domain.Hotels.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class HotelRepository : IHotelRepository
{
    private readonly ExplorerDbContext _context;

    public HotelRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<Hotel>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Hotels
            .AsNoTracking()
            .Include(h => h.City)
            .ToListAsync(cancellationToken);
    }

    public async Task<Hotel?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.Hotels
            .Include(h => h.City)
            .FirstOrDefaultAsync(h => h.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<Hotel>> GetByCityIdAsync(string cityId, CancellationToken cancellationToken = default)
    {
        return await _context.Hotels
            .AsNoTracking()
            .Where(h => h.CityId == cityId)
            .Include(h => h.City)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(Hotel hotel, CancellationToken cancellationToken = default)
    {
        await _context.Hotels.AddAsync(hotel, cancellationToken);
    }

    public void Update(Hotel hotel)
    {
        _context.Hotels.Update(hotel);
    }

    public void Delete(Hotel hotel)
    {
        _context.Hotels.Remove(hotel);
    }
}
