using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Entities;
using Explorer.Domain.Posts.Repositories;
using Explorer.Domain.Regions.Repositories;
using FluentValidation;
using MediatR;

namespace Explorer.Application.Posts.Commands.CreatePost;

public record CreatePostCommand(
    string Title,
    string Content,
    string ImageUrl,
    string AuthorId,
    string AuthorName,
    string? RegionId,
    string? Category
) : IRequest<Guid>;

public class CreatePostCommandValidator : AbstractValidator<CreatePostCommand>
{
    public CreatePostCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("عنوان المنشور مطلوب.")
            .MaximumLength(200).WithMessage("العنوان يجب ألا يتجاوز 200 حرف.");

        RuleFor(x => x.Content)
            .NotEmpty().WithMessage("محتوى المنشور مطلوب.")
            .MaximumLength(10000).WithMessage("محتوى المنشور يجب ألا يتجاوز 10000 حرف.");

        RuleFor(x => x.ImageUrl)
            .NotNull().WithMessage("رابط الصورة غير صالح.")
            .MaximumLength(500).WithMessage("رابط الصورة يجب ألا يتجاوز 500 حرف.")
            .Must(IsSafeImageUrl).WithMessage("يجب أن يكون رابط الصورة HTTPS أو مساراً محلياً آمناً.");

        RuleFor(x => x.Category)
            .MaximumLength(50).WithMessage("التصنيف يجب ألا يتجاوز 50 حرفاً.");
    }

    private static bool IsSafeImageUrl(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return true;
        if (value.StartsWith("/", StringComparison.Ordinal) && !value.StartsWith("//", StringComparison.Ordinal)
            && !value.Contains("..", StringComparison.Ordinal)) return true;
        return Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;
    }
}

public class CreatePostCommandHandler : IRequestHandler<CreatePostCommand, Guid>
{
    private readonly IPostRepository _postRepository;
    private readonly IRegionRepository _regionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreatePostCommandHandler(
        IPostRepository postRepository, 
        IRegionRepository regionRepository,
        IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _regionRepository = regionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Handle(CreatePostCommand request, CancellationToken cancellationToken)
    {
        // Region ids are lowercase slugs; an empty string from the form means "no region".
        var regionId = string.IsNullOrWhiteSpace(request.RegionId) ? null : request.RegionId.Trim().ToLowerInvariant();

        if (regionId is not null)
        {
            var region = await _regionRepository.GetByIdAsync(regionId, cancellationToken);
            if (region is null) throw new KeyNotFoundException("Region not found.");
        }

        var post = new Post(
            request.Title,
            request.Content,
            request.ImageUrl,
            request.AuthorId,
            request.AuthorName,
            regionId,
            request.Category
        );

        await _postRepository.AddAsync(post, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return post.Id;
    }
}