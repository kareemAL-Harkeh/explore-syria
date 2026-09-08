using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Regions.Repositories;
using MediatR;

namespace Explorer.Application.Regions.Commands;

public record DeleteRegionCommand(string Id) : IRequest<bool>;

public class DeleteRegionCommandHandler : IRequestHandler<DeleteRegionCommand, bool>
{
    private readonly IRegionRepository _regionRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteRegionCommandHandler(IRegionRepository regionRepository, IUnitOfWork unitOfWork)
    {
        _regionRepository = regionRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<bool> Handle(DeleteRegionCommand request, CancellationToken cancellationToken)
    {
        var existing = await _regionRepository.GetByIdAsync(request.Id, cancellationToken);
        if (existing is null) return false;

        _regionRepository.Delete(existing);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }
}