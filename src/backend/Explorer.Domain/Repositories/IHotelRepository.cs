using Explorer.Domain.Hotels.Entities;

namespace Explorer.Domain.Hotels.Repositories;

public interface IHotelRepository
{
    Task<IReadOnlyList<Hotel>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Hotel?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Hotel>> GetByCityIdAsync(string cityId, CancellationToken cancellationToken = default);
    Task AddAsync(Hotel hotel, CancellationToken cancellationToken = default);
    void Update(Hotel hotel);
    void Delete(Hotel hotel);
}
