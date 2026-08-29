using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Cities.Commands;

public record UpdateCityCommand(string Id, CityDto City) : IRequest<CityDto?>;

public class UpdateCityCommandHandler : IRequestHandler<UpdateCityCommand, CityDto?>
{
    private readonly ICityRepository _repository;

    public UpdateCityCommandHandler(ICityRepository repository)
    {
        _repository = repository;
    }

    public async Task<CityDto?> Handle(UpdateCityCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id);
        if (existing is null) return null;

        var city = City.Create(request.Id, request.City.RegionId, request.City.Name, request.City.NameArabic, request.City.Description, request.City.ImageUrl);
        await _repository.UpdateAsync(city);
        return city.ToDto();
    }
}
