using Explorer.Domain.Places.Entities;

namespace Explorer.Domain.Places.Repositories;

public interface IPlaceRepository
{
    Task<IReadOnlyList<Place>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Place?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Place>> GetByCityIdAsync(string cityId, CancellationToken cancellationToken = default);
    Task AddAsync(Place place, CancellationToken cancellationToken = default);
    void Update(Place place);
    void Delete(Place place);
}