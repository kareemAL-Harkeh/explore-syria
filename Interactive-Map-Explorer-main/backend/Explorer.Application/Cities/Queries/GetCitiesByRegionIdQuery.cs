using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Cities.Queries;

public record GetCitiesByRegionIdQuery(string RegionId) : IRequest<IEnumerable<CityDto>>;

public class GetCitiesByRegionIdQueryHandler : IRequestHandler<GetCitiesByRegionIdQuery, IEnumerable<CityDto>>
{
    private readonly ICityRepository _repository;

    public GetCitiesByRegionIdQueryHandler(ICityRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<CityDto>> Handle(GetCitiesByRegionIdQuery request, CancellationToken cancellationToken)
    {
        var cities = await _repository.GetByRegionIdAsync(request.RegionId);
        return cities.Select(c => c.ToDto());
    }
}
