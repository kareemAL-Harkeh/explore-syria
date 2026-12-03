using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Common.Interfaces;
using MediatR;

namespace Explorer.Application.Hotels.Commands;

public record DeleteHotelCommand(string Id) : IRequest<bool>;

public class DeleteHotelCommandHandler : IRequestHandler<DeleteHotelCommand, bool>
{
    private readonly IUnitOfWork _unitOfWork;

    public DeleteHotelCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteHotelCommand request, CancellationToken cancellationToken)
    {
        var hotel = await _unitOfWork.Hotels.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException($"Hotel '{request.Id}' was not found.");

        _unitOfWork.Hotels.Delete(hotel);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}
