using Explorer.Domain.Places.Entities;

namespace Explorer.Domain.Repositories;

public interface IPlaceRepository
{
    Task<IEnumerable<Place>> GetAllAsync();
    Task<Place?> GetByIdAsync(string id);
    Task<IEnumerable<Place>> GetByRegionIdAsync(string regionId);
    Task AddAsync(Place place);
    Task UpdateAsync(Place place);
    Task DeleteAsync(string id);
}
