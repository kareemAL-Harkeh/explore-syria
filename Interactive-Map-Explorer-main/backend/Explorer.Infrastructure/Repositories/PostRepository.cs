// Explorer.Infrastructure.Data/Repositories/PostRepository.cs
using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Data.Repositories;

public class PostRepository : IPostRepository
{
    private readonly ExplorerDbContext _context;

    public PostRepository(ExplorerDbContext context)
    {
        _context = context;
    }

    public async Task<List<Post>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Posts
            .Include(p => p.Comments)
            .Include(p => p.Likes)
            .Include(p => p.Region) // 🌟 لتحميل بيانات المنطقة (الاسم العربي) مع كل بوست
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<Post?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Posts
            .Include(p => p.Comments)
            .Include(p => p.Likes)
            .Include(p => p.Region) // 🌟 نفس الشي هون
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public void Add(Post post)
    {
        _context.Posts.Add(post);
    }

    public void Update(Post post)
    {
        _context.Posts.Update(post);
    }

    public void Delete(Post post)
    {
        _context.Posts.Remove(post);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
}
