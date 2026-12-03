using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Repositories;

public class PostRepository : IPostRepository
{
    private readonly ExplorerDbContext _context;

    public PostRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<Post>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Posts
            .AsNoTracking()
            .Include(p => p.Comments)
            .Include(p => p.Likes)
            .Include(p => p.Region)
            .AsSplitQuery()
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Post>> GetPagedAsync(int skip, int take, CancellationToken cancellationToken = default)
    {
        // AsSplitQuery avoids the Comments x Likes cartesian explosion of a single joined query.
        return await _context.Posts
            .AsNoTracking()
            .Include(p => p.Comments)
            .Include(p => p.Likes)
            .Include(p => p.Region)
            .AsSplitQuery()
            .OrderByDescending(p => p.CreatedAt)
            .ThenBy(p => p.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }

    public async Task<Post?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Posts
            .Include(p => p.Comments)
            .Include(p => p.Likes)
            .Include(p => p.Region)
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task AddAsync(Post post, CancellationToken cancellationToken = default)
    {
        await _context.Posts.AddAsync(post, cancellationToken);
    }

    public void Update(Post post)
    {
        _context.Posts.Update(post);
    }

    public void Delete(Post post)
    {
        _context.Posts.Remove(post);
    }
}