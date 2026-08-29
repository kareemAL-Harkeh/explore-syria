using Explorer.Domain.Cities.Entities;

namespace Explorer.Domain.Repositories;

public interface ICityRepository
{
    Task<IEnumerable<City>> GetAllAsync();
    Task<City?> GetByIdAsync(string id);
    Task<IEnumerable<City>> GetByRegionIdAsync(string regionId);
    Task AddAsync(City city);
    Task UpdateAsync(City city);
    Task DeleteAsync(string id);
}
