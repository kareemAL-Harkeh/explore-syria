using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Posts.Repositories;
using Explorer.Domain.Regions.Repositories;
using FluentValidation;
using MediatR;

namespace Explorer.Application.Posts.Commands.UpdatePost;

public record UpdatePostCommand(
    Guid Id,
    string Title,
    string Content,
    string ImageUrl,
    string? RegionId,
    string? Category,
    string CurrentUserId,
    string CurrentUserRole
) : IRequest<bool>;

public class UpdatePostCommandValidator : AbstractValidator<UpdatePostCommand>
{
    public UpdatePostCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("عنوان المنشور مطلوب.")
            .MaximumLength(200).WithMessage("العنوان يجب ألا يتجاوز 200 حرف.");

        RuleFor(x => x.Content)
            .NotEmpty().WithMessage("محتوى المنشور مطلوب.")
            .MaximumLength(10000).WithMessage("محتوى المنشور يجب ألا يتجاوز 10000 حرف.");

        RuleFor(x => x.ImageUrl)
            .NotNull().WithMessage("رابط الصورة غير صالح.")
            .MaximumLength(500).WithMessage("رابط الصورة يجب ألا يتجاوز 500 حرف.");

        RuleFor(x => x.Category)
            .MaximumLength(50).WithMessage("التصنيف يجب ألا يتجاوز 50 حرفاً.");
    }
}

public class UpdatePostCommandHandler : IRequestHandler<UpdatePostCommand, bool>
{
    private readonly IPostRepository _postRepository;
    private readonly IRegionRepository _regionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdatePostCommandHandler(
        IPostRepository postRepository,
        IRegionRepository regionRepository,
        IUnitOfWork unitOfWork)
    {
        _postRepository = postRepository;
        _regionRepository = regionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(UpdatePostCommand request, CancellationToken cancellationToken)
    {
        var post = await _postRepository.GetByIdAsync(request.Id, cancellationToken);
        if (post is null) throw new KeyNotFoundException("المنشور غير موجود.");

        if (post.AuthorId != request.CurrentUserId && request.CurrentUserRole != "Admin")
            throw new UnauthorizedAccessException("ليس لديك صلاحية لتعديل هذا المنشور.");

        var regionId = string.IsNullOrWhiteSpace(request.RegionId) ? null : request.RegionId.Trim().ToLowerInvariant();

        if (regionId is not null)
        {
            var region = await _regionRepository.GetByIdAsync(regionId, cancellationToken);
            if (region is null) throw new KeyNotFoundException("Region not found.");
        }

        post.UpdateDetails(request.Title, request.Content, request.ImageUrl, regionId, request.Category);

        _postRepository.Update(post);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}