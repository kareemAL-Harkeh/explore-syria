using Explorer.Application.Mappings;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Common.ValueObjects;
using Explorer.Domain.Regions.Entities;
using Explorer.Domain.Regions.Repositories;
using MediatR;

namespace Explorer.Application.Regions.Commands;

public record CreateRegionCommand(
    string Id,
    string Name,
    string NameArabic,
    string Description,
    string[] Highlights,
    string? ImageUrl,
    double Latitude,
    double Longitude
) : IRequest<RegionDto>;

public class CreateRegionCommandHandler : IRequestHandler<CreateRegionCommand, RegionDto>
{
    private readonly IRegionRepository _regionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateRegionCommandHandler(IRegionRepository regionRepository, IUnitOfWork unitOfWork)
    {
        _regionRepository = regionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<RegionDto> Handle(CreateRegionCommand request, CancellationToken cancellationToken)
    {
        var geoLocation = new GeoLocation(request.Latitude, request.Longitude);

        var region = Region.Create(
            request.Id,
            request.Name,
            request.NameArabic,
            request.Description,
            request.Highlights,
            request.ImageUrl,
            geoLocation
        );

        await _regionRepository.AddAsync(region, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return region.ToDto();
    }
}