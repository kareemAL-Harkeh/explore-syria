using Explorer.Application.Mappings;
using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Common.Interfaces;
using MediatR;

namespace Explorer.Application.CarRentals.Queries;

public record GetCarRentalsByCityQuery(string CityId) : IRequest<IReadOnlyList<CarRentalDto>>;

public class GetCarRentalsByCityQueryHandler : IRequestHandler<GetCarRentalsByCityQuery, IReadOnlyList<CarRentalDto>>
{
    private readonly IUnitOfWork _unitOfWork;

    public GetCarRentalsByCityQueryHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<CarRentalDto>> Handle(GetCarRentalsByCityQuery request, CancellationToken cancellationToken)
    {
        var city = await _unitOfWork.Cities.GetByIdAsync(request.CityId, cancellationToken);
        if (city is null)
        {
            throw new NotFoundException($"City '{request.CityId}' was not found.");
        }

        var carRentals = await _unitOfWork.CarRentals.GetByCityIdAsync(request.CityId, cancellationToken);
        return carRentals.Select(c => c.ToDto()).ToList();
    }
}
