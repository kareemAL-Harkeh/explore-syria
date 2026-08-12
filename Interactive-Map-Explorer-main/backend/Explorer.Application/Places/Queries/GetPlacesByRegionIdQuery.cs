using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Places.Queries;

public record GetPlacesByRegionIdQuery(string RegionId) : IRequest<IEnumerable<PlaceDto>>;

public class GetPlacesByRegionIdQueryHandler : IRequestHandler<GetPlacesByRegionIdQuery, IEnumerable<PlaceDto>>
{
    private readonly IPlaceRepository _repository;

    public GetPlacesByRegionIdQueryHandler(IPlaceRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<PlaceDto>> Handle(GetPlacesByRegionIdQuery request, CancellationToken cancellationToken)
    {
        var places = await _repository.GetByRegionIdAsync(request.RegionId);
        return places.Select(p => p.ToDto());
    }
}
