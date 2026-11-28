using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Common.ValueObjects;
using MediatR;

namespace Explorer.Application.Cities.Commands;

public record UpdateCityCommand(
    string Id,
    string RegionId,
    string Name,
    string NameArabic,
    string Description,
    string? ImageUrl,
    double Latitude,
    double Longitude
) : IRequest<CityDto?>;

public class UpdateCityCommandHandler : IRequestHandler<UpdateCityCommand, CityDto?>
{
    private readonly ICityRepository _cityRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCityCommandHandler(ICityRepository cityRepository, IUnitOfWork unitOfWork)
    {
        _cityRepository = cityRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<CityDto?> Handle(UpdateCityCommand request, CancellationToken cancellationToken)
    {
        var existingCity = await _cityRepository.GetByIdAsync(request.Id, cancellationToken);
        if (existingCity is null) return null;

        var geoLocation = new GeoLocation(request.Latitude, request.Longitude);

        existingCity.UpdateDetails(
            existingCity.Id,
            request.RegionId,
            request.Name,
            request.NameArabic,
            request.Description,
            request.ImageUrl,
            geoLocation
        );

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return existingCity.ToDto();
    }
}