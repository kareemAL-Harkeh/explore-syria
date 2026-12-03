using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Common.ValueObjects;
using MediatR;

namespace Explorer.Application.Cities.Commands;

public record CreateCityCommand(
    string Id,
    string RegionId,
    string Name,
    string NameArabic,
    string Description,
    string? ImageUrl,
    double Latitude,
    double Longitude
) : IRequest<CityDto>;

public class CreateCityCommandHandler : IRequestHandler<CreateCityCommand, CityDto>
{
    private readonly ICityRepository _cityRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateCityCommandHandler(ICityRepository cityRepository, IUnitOfWork unitOfWork)
    {
        _cityRepository = cityRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<CityDto> Handle(CreateCityCommand request, CancellationToken cancellationToken)
    {
        var cityId = string.IsNullOrWhiteSpace(request.Id) ? Guid.NewGuid().ToString() : request.Id;
        
        var geoLocation = new GeoLocation(request.Latitude, request.Longitude);

        var city = City.Create(
            cityId,
            request.RegionId,
            request.Name,
            request.NameArabic,
            request.Description,
            request.ImageUrl,
            geoLocation
        );

        await _cityRepository.AddAsync(city, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return city.ToDto();
    }
}