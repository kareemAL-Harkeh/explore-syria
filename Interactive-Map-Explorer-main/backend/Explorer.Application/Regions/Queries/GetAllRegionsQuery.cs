using Explorer.Application.Mappings;
using Explorer.Domain.Regions.Repositories;
using MediatR;

namespace Explorer.Application.Regions.Queries;

public record GetAllRegionsQuery : IRequest<IReadOnlyList<RegionDto>>;

public class GetAllRegionsQueryHandler : IRequestHandler<GetAllRegionsQuery, IReadOnlyList<RegionDto>>
{
    private readonly IRegionRepository _repository;

    public GetAllRegionsQueryHandler(IRegionRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<RegionDto>> Handle(GetAllRegionsQuery request, CancellationToken cancellationToken)
    {
        var regions = await _repository.GetAllAsync(cancellationToken);
        return regions.Select(r => r.ToDto()).ToList();
    }
}