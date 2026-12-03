using Explorer.Domain.Posts.Entities;

namespace Explorer.Domain.Posts.Repositories;

public interface IPostRepository
{
    Task<IReadOnlyList<Post>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Post>> GetPagedAsync(int skip, int take, CancellationToken cancellationToken = default);
    Task<Post?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(Post post, CancellationToken cancellationToken = default);
    void Update(Post post);
    void Delete(Post post);
}