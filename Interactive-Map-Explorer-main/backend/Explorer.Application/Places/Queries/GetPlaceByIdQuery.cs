using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Places.Queries;

public record GetPlaceByIdQuery(string Id) : IRequest<PlaceDto?>;

public class GetPlaceByIdQueryHandler : IRequestHandler<GetPlaceByIdQuery, PlaceDto?>
{
    private readonly IPlaceRepository _repository;

    public GetPlaceByIdQueryHandler(IPlaceRepository repository)
    {
        _repository = repository;
    }

    public async Task<PlaceDto?> Handle(GetPlaceByIdQuery request, CancellationToken cancellationToken)
    {
        var place = await _repository.GetByIdAsync(request.Id);
        return place?.ToDto();
    }
}
