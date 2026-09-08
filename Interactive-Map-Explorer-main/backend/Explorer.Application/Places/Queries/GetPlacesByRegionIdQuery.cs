using Explorer.Application.Mappings;
using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Queries;

public record GetPlacesByRegionIdQuery(string RegionId) : IRequest<IReadOnlyList<PlaceDto>>;

public class GetPlacesByRegionIdQueryHandler : IRequestHandler<GetPlacesByRegionIdQuery, IReadOnlyList<PlaceDto>>
{
    private readonly ICityRepository _cityRepository;
    private readonly IPlaceRepository _placeRepository;

    public GetPlacesByRegionIdQueryHandler(ICityRepository cityRepository, IPlaceRepository placeRepository)
    {
        _cityRepository = cityRepository;
        _placeRepository = placeRepository;
    }

    public async Task<IReadOnlyList<PlaceDto>> Handle(GetPlacesByRegionIdQuery request, CancellationToken cancellationToken)
    {
        // 1. جلب مدن المحافظة
        var cities = await _cityRepository.GetByRegionIdAsync(request.RegionId, cancellationToken);
        if (!cities.Any()) return Array.Empty<PlaceDto>();

        // 2. تجميع معالم كافة المدن التابعة للـ Region
        var resultList = new List<PlaceDto>();
        foreach (var city in cities)
        {
            var places = await _placeRepository.GetByCityIdAsync(city.Id, cancellationToken);
            resultList.AddRange(places.Select(p => p.ToDto()));
        }

        return resultList;
    }
}