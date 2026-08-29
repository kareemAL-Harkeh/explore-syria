using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Cities.Queries;

public record GetAllCitiesQuery : IRequest<IEnumerable<CityDto>>;

public class GetAllCitiesQueryHandler : IRequestHandler<GetAllCitiesQuery, IEnumerable<CityDto>>
{
    private readonly ICityRepository _repository;

    public GetAllCitiesQueryHandler(ICityRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<CityDto>> Handle(GetAllCitiesQuery request, CancellationToken cancellationToken)
    {
        var cities = await _repository.GetAllAsync();
        return cities.Select(c => c.ToDto());
    }
}
