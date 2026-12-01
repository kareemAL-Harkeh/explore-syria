using Explorer.Application.Common.Models;
using Explorer.Application.Mappings;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Queries;

public record GetPlacesQuery(
    string? SearchTerm = null,
    string? CityId = null,
    string? RegionId = null,
    string? Category = null,
    string? SortBy = null,
    string? SortOrder = null,
    int PageNumber = 1,
    int PageSize = 10) : IRequest<PagedResult<PlaceDto>>;

public class GetPlacesQueryHandler : IRequestHandler<GetPlacesQuery, PagedResult<PlaceDto>>
{
    private readonly IPlaceRepository _placeRepository;

    public GetPlacesQueryHandler(IPlaceRepository placeRepository)
    {
        _placeRepository = placeRepository;
    }

    public async Task<PagedResult<PlaceDto>> Handle(
        GetPlacesQuery request,
        CancellationToken cancellationToken)
    {
        var pageNumber = Math.Max(1, request.PageNumber);
        var pageSize = Math.Clamp(request.PageSize, 1, 100);
        var sortDescending = string.Equals(request.SortOrder, "desc", StringComparison.OrdinalIgnoreCase);

        var (places, totalCount) = await _placeRepository.GetFilteredAsync(
            request.SearchTerm,
            request.CityId,
            request.RegionId,
            request.Category,
            request.SortBy,
            sortDescending,
            pageNumber,
            pageSize,
            cancellationToken);

        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        return new PagedResult<PlaceDto>
        {
            Items = places.Select(place => place.ToDto()).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = totalPages
        };
    }
}