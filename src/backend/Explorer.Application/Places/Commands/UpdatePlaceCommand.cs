using Explorer.Application.Mappings;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Commands;

public record UpdatePlaceCommand(
    string Id,
    string CityId,
    string Name,
    string NameArabic,
    string Description,
    string Category,
    string? ImageUrl,
    double? Latitude,
    double? Longitude
) : IRequest<PlaceDto?>;

public class UpdatePlaceCommandHandler : IRequestHandler<UpdatePlaceCommand, PlaceDto?>
{
    private readonly IPlaceRepository _placeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdatePlaceCommandHandler(IPlaceRepository placeRepository, IUnitOfWork unitOfWork)
    {
        _placeRepository = placeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PlaceDto?> Handle(UpdatePlaceCommand request, CancellationToken cancellationToken)
    {
        var existingPlace = await _placeRepository.GetByIdAsync(request.Id, cancellationToken);
        if (existingPlace is null) return null;

        existingPlace.UpdateDetails(
            existingPlace.Id,
            request.CityId,
            request.Name,
            request.NameArabic,
            request.Description,
            request.Category,
            request.ImageUrl,
            request.Latitude,
            request.Longitude
        );

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return existingPlace.ToDto();
    }
}