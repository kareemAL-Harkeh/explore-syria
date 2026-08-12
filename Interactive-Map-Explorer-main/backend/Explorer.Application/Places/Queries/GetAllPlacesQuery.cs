using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Places.Queries;

public record GetAllPlacesQuery : IRequest<IEnumerable<PlaceDto>>;

public class GetAllPlacesQueryHandler : IRequestHandler<GetAllPlacesQuery, IEnumerable<PlaceDto>>
{
    private readonly IPlaceRepository _repository;

    public GetAllPlacesQueryHandler(IPlaceRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<PlaceDto>> Handle(GetAllPlacesQuery request, CancellationToken cancellationToken)
    {
        var places = await _repository.GetAllAsync();
        return places.Select(p => p.ToDto());
    }
}
