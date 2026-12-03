using Explorer.Domain.CarRentals.Entities;

namespace Explorer.Domain.CarRentals.Repositories;

public interface ICarRentalRepository
{
    Task<IReadOnlyList<CarRental>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<CarRental?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CarRental>> GetByCityIdAsync(string cityId, CancellationToken cancellationToken = default);
    Task AddAsync(CarRental carRental, CancellationToken cancellationToken = default);
    void Update(CarRental carRental);
    void Delete(CarRental carRental);
}
