using Explorer.Domain.Regions.Entities;

namespace Explorer.Domain.Repositories;

public interface IRegionRepository
{
    Task<IEnumerable<Region>> GetAllAsync();
    Task<Region?> GetByIdAsync(string id);
    Task AddAsync(Region region);
    Task UpdateAsync(Region region);
    Task DeleteAsync(string id);
}
