using Explorer.Application.Mappings;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Common.ValueObjects;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Regions.Repositories;
using MediatR;

namespace Explorer.Application.Regions.Commands;

public record UpdateRegionCommand(
    string Id,
    string Name,
    string NameArabic,
    string Description,
    string[] Highlights,
    string? ImageUrl,
    double Latitude,
    double Longitude
) : IRequest<RegionDto?>;

public class UpdateRegionCommandHandler : IRequestHandler<UpdateRegionCommand, RegionDto?>
{
    private readonly IRegionRepository _regionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateRegionCommandHandler(IRegionRepository regionRepository, IUnitOfWork unitOfWork)
    {
        _regionRepository = regionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<RegionDto?> Handle(UpdateRegionCommand request, CancellationToken cancellationToken)
    {
        var existing = await _regionRepository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null) return null;

        var geoLocation = new GeoLocation(request.Latitude, request.Longitude);

        existing.UpdateDetails(
            existing.Id,
            request.Name,
            request.NameArabic,
            request.Description,
            request.Highlights,
            request.ImageUrl,
            geoLocation
        );

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return existing.ToDto();
    }
}