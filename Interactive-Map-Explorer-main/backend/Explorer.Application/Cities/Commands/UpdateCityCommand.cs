using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Entities;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using MediatR;

namespace Explorer.Application.Cities.Commands;

public record UpdateCityCommand(
    string Id,
    string RegionId,
    string Name,
    string NameArabic,
    string Description,
    string? ImageUrl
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

        existingCity.UpdateDetails(
            existingCity.Id,
            request.RegionId,
            request.Name,
            request.NameArabic,
            request.Description,
            request.ImageUrl
        );

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return existingCity.ToDto();
    }
}