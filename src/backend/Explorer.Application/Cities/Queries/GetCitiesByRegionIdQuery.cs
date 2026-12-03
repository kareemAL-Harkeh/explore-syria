using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Repositories;
using MediatR;

namespace Explorer.Application.Cities.Queries;

public record GetCitiesByRegionIdQuery(string RegionId) : IRequest<IReadOnlyList<CityDto>>;

public class GetCitiesByRegionIdQueryHandler : IRequestHandler<GetCitiesByRegionIdQuery, IReadOnlyList<CityDto>>
{
    private readonly ICityRepository _cityRepository;

    public GetCitiesByRegionIdQueryHandler(ICityRepository cityRepository)
    {
        _cityRepository = cityRepository;
    }

    public async Task<IReadOnlyList<CityDto>> Handle(GetCitiesByRegionIdQuery request, CancellationToken cancellationToken)
    {
        var cities = await _cityRepository.GetByRegionIdAsync(request.RegionId, cancellationToken);
        return cities.Select(c => c.ToDto()).ToList();
    }
}