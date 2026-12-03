using Explorer.Domain.CarRentals.Repositories;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Hotels.Repositories;
using Explorer.Infrastructure.Data;

namespace Explorer.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ExplorerDbContext _context;

    public UnitOfWork(ExplorerDbContext context, ICityRepository cities, IHotelRepository hotels, ICarRentalRepository carRentals)
    {
        _context = context;
        Cities = cities;
        Hotels = hotels;
        CarRentals = carRentals;
    }

    public ICityRepository Cities { get; }
    public IHotelRepository Hotels { get; }
    public ICarRentalRepository CarRentals { get; }

    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.SaveChangesAsync(cancellationToken);
    }
}