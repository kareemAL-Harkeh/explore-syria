using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Repositories;
using MediatR;

namespace Explorer.Application.Cities.Queries;

public record GetAllCitiesQuery : IRequest<IReadOnlyList<CityDto>>;

public class GetAllCitiesQueryHandler : IRequestHandler<GetAllCitiesQuery, IReadOnlyList<CityDto>>
{
    private readonly ICityRepository _cityRepository;

    public GetAllCitiesQueryHandler(ICityRepository cityRepository)
    {
        _cityRepository = cityRepository;
    }

    public async Task<IReadOnlyList<CityDto>> Handle(GetAllCitiesQuery request, CancellationToken cancellationToken)
    {
        var cities = await _cityRepository.GetAllAsync(cancellationToken);
        return cities.Select(c => c.ToDto()).ToList();
    }
}