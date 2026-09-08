using Explorer.Domain.Regions.Entities;

namespace Explorer.Domain.Regions.Repositories;

public interface IRegionRepository
{
    Task<IReadOnlyList<Region>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Region?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task AddAsync(Region region, CancellationToken cancellationToken = default);
    void Update(Region region);
    void Delete(Region region);
}