using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Regions.Queries;

public record GetAllRegionsQuery : IRequest<IEnumerable<RegionDto>>;

public class GetAllRegionsQueryHandler : IRequestHandler<GetAllRegionsQuery, IEnumerable<RegionDto>>
{
    private readonly IRegionRepository _repository;

    public GetAllRegionsQueryHandler(IRegionRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<RegionDto>> Handle(GetAllRegionsQuery request, CancellationToken cancellationToken)
    {
        var regions = await _repository.GetAllAsync();
        return regions.Select(r => r.ToDto());
    }
}
