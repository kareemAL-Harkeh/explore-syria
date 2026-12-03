using Explorer.Application.Mappings;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Places.Entities;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Commands;

public record CreatePlaceCommand(
    string Id,
    string CityId,
    string Name,
    string NameArabic,
    string Description,
    string Category,
    string? ImageUrl,
    double? Latitude,
    double? Longitude
) : IRequest<PlaceDto>;

public class CreatePlaceCommandHandler : IRequestHandler<CreatePlaceCommand, PlaceDto>
{
    private readonly IPlaceRepository _placeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreatePlaceCommandHandler(IPlaceRepository placeRepository, IUnitOfWork unitOfWork)
    {
        _placeRepository = placeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PlaceDto> Handle(CreatePlaceCommand request, CancellationToken cancellationToken)
    {
        var placeId = string.IsNullOrWhiteSpace(request.Id) ? Guid.NewGuid().ToString() : request.Id;

        var place = Place.Create(
            placeId,
            request.CityId,
            request.Name,
            request.NameArabic,
            request.Description,
            request.Category,
            request.ImageUrl,
            request.Latitude,
            request.Longitude
        );

        await _placeRepository.AddAsync(place, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return place.ToDto();
    }
}