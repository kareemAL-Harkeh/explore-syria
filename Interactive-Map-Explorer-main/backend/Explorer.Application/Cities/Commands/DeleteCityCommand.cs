using MediatR;
using Explorer.Domain.Repositories;

namespace Explorer.Application.Cities.Commands;

public record DeleteCityCommand(string Id) : IRequest<bool>;

public class DeleteCityCommandHandler : IRequestHandler<DeleteCityCommand, bool>
{
    private readonly ICityRepository _repository;

    public DeleteCityCommandHandler(ICityRepository repository)
    {
        _repository = repository;
    }

    public async Task<bool> Handle(DeleteCityCommand request, CancellationToken cancellationToken)
    {
        var existing = await _repository.GetByIdAsync(request.Id);
        if (existing is null) return false;

        await _repository.DeleteAsync(request.Id);
        return true;
    }
}
