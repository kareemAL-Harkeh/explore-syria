using Explorer.Domain.Cities.Repositories;
using Explorer.Domain.Common.Interfaces;
using MediatR;

namespace Explorer.Application.Cities.Commands;

public record DeleteCityCommand(string Id) : IRequest<bool>;

public class DeleteCityCommandHandler : IRequestHandler<DeleteCityCommand, bool>
{
    private readonly ICityRepository _cityRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCityCommandHandler(ICityRepository cityRepository, IUnitOfWork unitOfWork)
    {
        _cityRepository = cityRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteCityCommand request, CancellationToken cancellationToken)
    {
        var existingCity = await _cityRepository.GetByIdAsync(request.Id, cancellationToken);
        if (existingCity is null) return false;

        _cityRepository.Delete(existingCity);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}