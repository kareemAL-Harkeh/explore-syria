using Explorer.Application.Mappings;
using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Common.Interfaces;
using MediatR;

namespace Explorer.Application.Hotels.Queries;

public record GetHotelsByCityQuery(string CityId) : IRequest<IReadOnlyList<HotelDto>>;

public class GetHotelsByCityQueryHandler : IRequestHandler<GetHotelsByCityQuery, IReadOnlyList<HotelDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetHotelsByCityQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<HotelDto>> Handle(GetHotelsByCityQuery request, CancellationToken cancellationToken)
    {
        var city = await _unitOfWork.Cities.GetByIdAsync(request.CityId, cancellationToken);
        if (city is null)
        {
            throw new NotFoundException($"City '{request.CityId}' was not found.");
        }

        var hotels = await _unitOfWork.Hotels.GetByCityIdAsync(request.CityId, cancellationToken);
        return hotels.Select(h => h.ToDto()).ToList();
    }
}
