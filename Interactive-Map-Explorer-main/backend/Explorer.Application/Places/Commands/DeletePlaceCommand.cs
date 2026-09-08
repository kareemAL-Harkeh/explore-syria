using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Places.Repositories;
using MediatR;

namespace Explorer.Application.Places.Commands;

public record DeletePlaceCommand(string Id) : IRequest<bool>;

public class DeletePlaceCommandHandler : IRequestHandler<DeletePlaceCommand, bool>
{
    private readonly IPlaceRepository _placeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeletePlaceCommandHandler(IPlaceRepository placeRepository, IUnitOfWork unitOfWork)
    {
        _placeRepository = placeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeletePlaceCommand request, CancellationToken cancellationToken)
    {
        var existingPlace = await _placeRepository.GetByIdAsync(request.Id, cancellationToken);
        if (existingPlace is null) return false;

        _placeRepository.Delete(existingPlace);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}