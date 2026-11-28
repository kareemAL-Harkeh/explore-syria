using Explorer.Domain.CarRentals.Repositories;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Hotels.Repositories;

namespace Explorer.Domain.Common.Interfaces;

public interface IUnitOfWork
{
    ICityRepository Cities { get; }
    IHotelRepository Hotels { get; }
    ICarRentalRepository CarRentals { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}