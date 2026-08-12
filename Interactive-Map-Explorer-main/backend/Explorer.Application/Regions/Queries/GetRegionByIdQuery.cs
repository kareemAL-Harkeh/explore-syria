using MediatR;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;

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
        var region = await _repository.GetByIdAsync(request.Id);
        return region?.ToDto();
    }
}
