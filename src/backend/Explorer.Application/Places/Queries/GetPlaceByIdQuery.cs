using Explorer.Application.Mappings;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Queries;

public record GetPlaceByIdQuery(string Id) : IRequest<PlaceDto?>;

public class GetPlaceByIdQueryHandler : IRequestHandler<GetPlaceByIdQuery, PlaceDto?>
{
    private readonly IPlaceRepository _placeRepository;

    public GetPlaceByIdQueryHandler(IPlaceRepository placeRepository)
    {
        _placeRepository = placeRepository;
    }

    public async Task<PlaceDto?> Handle(GetPlaceByIdQuery request, CancellationToken cancellationToken)
    {
        var place = await _placeRepository.GetByIdAsync(request.Id, cancellationToken);
        return place?.ToDto();
    }
}