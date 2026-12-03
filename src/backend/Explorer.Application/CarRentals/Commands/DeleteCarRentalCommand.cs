using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Common.Interfaces;
using MediatR;

namespace Explorer.Application.CarRentals.Commands;

public record DeleteCarRentalCommand(string Id) : IRequest<bool>;

public class DeleteCarRentalCommandHandler : IRequestHandler<DeleteCarRentalCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCarRentalCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteCarRentalCommand request, CancellationToken cancellationToken)
    {
        var carRental = await _unitOfWork.CarRentals.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException($"Car rental '{request.Id}' was not found.");

        _unitOfWork.CarRentals.Delete(carRental);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}
