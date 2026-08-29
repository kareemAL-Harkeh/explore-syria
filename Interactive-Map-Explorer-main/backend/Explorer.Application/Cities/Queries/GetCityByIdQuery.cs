using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Cities.Queries;

public record GetCityByIdQuery(string Id) : IRequest<CityDto?>;

public class GetCityByIdQueryHandler : IRequestHandler<GetCityByIdQuery, CityDto?>
{
    private readonly ICityRepository _repository;

    public GetCityByIdQueryHandler(ICityRepository repository)
    {
        _repository = repository;
    }

    public async Task<CityDto?> Handle(GetCityByIdQuery request, CancellationToken cancellationToken)
    {
        var city = await _repository.GetByIdAsync(request.Id);
        return city?.ToDto();
    }
}
