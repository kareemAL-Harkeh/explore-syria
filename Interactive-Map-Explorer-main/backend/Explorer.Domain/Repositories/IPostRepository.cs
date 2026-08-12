// Explorer.Domain/Posts/Repositories/IPostRepository.cs
using Explorer.Domain.Posts.Entities;

namespace Explorer.Domain.Posts.Repositories;

public interface IPostRepository
{
    Task<List<Post>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Post?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    void Add(Post post);
    void Update(Post post);
    void Delete(Post post);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}