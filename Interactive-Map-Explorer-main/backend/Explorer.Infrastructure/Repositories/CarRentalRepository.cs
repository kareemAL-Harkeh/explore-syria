using Explorer.Domain.CarRentals.Entities;
using Explorer.Domain.CarRentals.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class CarRentalRepository : ICarRentalRepository
{
    private readonly ExplorerDbContext _context;

    public CarRentalRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<CarRental>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.CarRentals
            .AsNoTracking()
            .Include(c => c.City)
            .ToListAsync(cancellationToken);
    }

    public async Task<CarRental?> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        return await _context.CarRentals
            .Include(c => c.City)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<CarRental>> GetByCityIdAsync(string cityId, CancellationToken cancellationToken = default)
    {
        return await _context.CarRentals
            .AsNoTracking()
            .Where(c => c.CityId == cityId)
            .Include(c => c.City)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(CarRental carRental, CancellationToken cancellationToken = default)
    {
        await _context.CarRentals.AddAsync(carRental, cancellationToken);
    }

    public void Update(CarRental carRental)
    {
        _context.CarRentals.Update(carRental);
    }

    public void Delete(CarRental carRental)
    {
        _context.CarRentals.Remove(carRental);
    }
}
