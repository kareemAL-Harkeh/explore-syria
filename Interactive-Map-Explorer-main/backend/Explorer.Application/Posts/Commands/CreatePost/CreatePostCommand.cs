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
            .NotEmpty().WithMessage("محتوى المنشور مطلوب.");

        RuleFor(x => x.ImageUrl)
            .NotNull().WithMessage("رابط الصورة غير صالح.")
            .MaximumLength(500).WithMessage("رابط الصورة يجب ألا يتجاوز 500 حرف.");

        RuleFor(x => x.Category)
            .MaximumLength(50).WithMessage("التصنيف يجب ألا يتجاوز 50 حرفاً.");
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
        if (request.RegionId is not null)
        {
            var region = await _regionRepository.GetByIdAsync(request.RegionId, cancellationToken);
            if (region is null) throw new KeyNotFoundException("Region not found.");
        }

        var post = new Post(
            request.Title,
            request.Content,
            request.ImageUrl,
            request.AuthorId,
            request.AuthorName,
            request.RegionId,
            request.Category
        );

        await _postRepository.AddAsync(post, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return post.Id;
    }
}