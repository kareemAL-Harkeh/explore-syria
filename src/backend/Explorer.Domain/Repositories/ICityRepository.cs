using Explorer.Domain.Cities.Entities;

namespace Explorer.Domain.Cities.Repositories;

public interface ICityRepository
{
    Task<IReadOnlyList<City>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<City?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<City>> GetByRegionIdAsync(string regionId, CancellationToken cancellationToken = default);
    Task AddAsync(City city, CancellationToken cancellationToken = default);
    void Update(City city);
    void Delete(City city);
}