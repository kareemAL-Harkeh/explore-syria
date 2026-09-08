using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Repositories;
using MediatR;

namespace Explorer.Application.Cities.Queries;

public record GetCityByIdQuery(string Id) : IRequest<CityDto?>;

public class GetCityByIdQueryHandler : IRequestHandler<GetCityByIdQuery, CityDto?>
{
    private readonly ICityRepository _cityRepository;

    public GetCityByIdQueryHandler(ICityRepository cityRepository)
    {
        _cityRepository = cityRepository;
    }

    public async Task<CityDto?> Handle(GetCityByIdQuery request, CancellationToken cancellationToken)
    {
        var city = await _cityRepository.GetByIdAsync(request.Id, cancellationToken);
        return city?.ToDto();
    }
}