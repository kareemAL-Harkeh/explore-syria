using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Cities.Commands;

public record CreateCityCommand(CityDto City) : IRequest<CityDto>;

public class CreateCityCommandHandler : IRequestHandler<CreateCityCommand, CityDto>
{
    private readonly ICityRepository _repository;

    public CreateCityCommandHandler(ICityRepository repository)
    {
        _repository = repository;
    }

    public async Task<CityDto> Handle(CreateCityCommand request, CancellationToken cancellationToken)
    {
        var cityId = string.IsNullOrWhiteSpace(request.City.Id) ? Guid.NewGuid().ToString() : request.City.Id;
        var city = City.Create(cityId, request.City.RegionId, request.City.Name, request.City.NameArabic, request.City.Description, request.City.ImageUrl);
        await _repository.AddAsync(city);
        return city.ToDto();
    }
}
