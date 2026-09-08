using Explorer.Application.Mappings;
using Explorer.Domain.Regions.Repositories;
using MediatR;

namespace Explorer.Application.Regions.Queries;

public record GetRegionByIdQuery(string Id) : IRequest<RegionDto?>;

public class GetRegionByIdQueryHandler : IRequestHandler<GetRegionByIdQuery, RegionDto?>
{
    private readonly IRegionRepository _repository;

    public GetRegionByIdQueryHandler(IRegionRepository repository)
    {
        _repository = repository;
    }

    public async Task<RegionDto?> Handle(GetRegionByIdQuery request, CancellationToken cancellationToken)
    {
        var region = await _repository.GetByIdAsync(request.Id, cancellationToken);
        return region?.ToDto();
    }
}