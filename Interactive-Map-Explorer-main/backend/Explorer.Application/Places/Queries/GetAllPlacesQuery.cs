using Explorer.Application.Mappings;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Queries;

public record GetAllPlacesQuery : IRequest<IReadOnlyList<PlaceDto>>;

public class GetAllPlacesQueryHandler : IRequestHandler<GetAllPlacesQuery, IReadOnlyList<PlaceDto>>
{
    private readonly IPlaceRepository _placeRepository;

    public GetAllPlacesQueryHandler(IPlaceRepository placeRepository)
    {
        _placeRepository = placeRepository;
    }

    public async Task<IReadOnlyList<PlaceDto>> Handle(GetAllPlacesQuery request, CancellationToken cancellationToken)
    {
        var places = await _placeRepository.GetAllAsync(cancellationToken);
        return places.Select(p => p.ToDto()).ToList();
    }
}