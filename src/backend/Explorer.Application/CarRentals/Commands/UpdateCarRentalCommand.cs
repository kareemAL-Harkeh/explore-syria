using Explorer.Application.Mappings;
using Explorer.Domain.CarRentals.Repositories;
using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Common.ValueObjects;
using FluentValidation;
using MediatR;

namespace Explorer.Application.CarRentals.Commands;

public record UpdateCarRentalCommand(
    string Id,
    string CityId,
    string CompanyName,
    string CompanyNameArabic,
    string Description,
    string Address,
    string PhoneNumber,
    decimal DailyRateStartingFrom,
    bool HasDriverOption,
    double Latitude,
    double Longitude) : IRequest<CarRentalDto?>;

public class UpdateCarRentalCommandValidator : AbstractValidator<UpdateCarRentalCommand>
{
    public UpdateCarRentalCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("CarRental Id is required.");

        RuleFor(x => x.CityId)
            .NotEmpty().WithMessage("CityId is required.");

        RuleFor(x => x.CompanyName)
            .NotEmpty().WithMessage("CompanyName is required.");

        RuleFor(x => x.CompanyNameArabic)
            .NotEmpty().WithMessage("CompanyNameArabic is required.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required.");

        RuleFor(x => x.Address)
            .NotEmpty().WithMessage("Address is required.");

        RuleFor(x => x.PhoneNumber)
            .NotEmpty().WithMessage("PhoneNumber is required.");

        RuleFor(x => x.DailyRateStartingFrom)
            .GreaterThanOrEqualTo(0).WithMessage("DailyRateStartingFrom cannot be negative.");

        RuleFor(x => x.Latitude)
            .InclusiveBetween(-90, 90).WithMessage("Latitude must be between -90 and 90 degrees.");

        RuleFor(x => x.Longitude)
            .InclusiveBetween(-180, 180).WithMessage("Longitude must be between -180 and 180 degrees.");
    }
}

public class UpdateCarRentalCommandHandler : IRequestHandler<UpdateCarRentalCommand, CarRentalDto?>
{
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCarRentalCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<CarRentalDto?> Handle(UpdateCarRentalCommand request, CancellationToken cancellationToken)
    {
        var carRental = await _unitOfWork.CarRentals.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException($"Car rental '{request.Id}' was not found.");

        var city = await _unitOfWork.Cities.GetByIdAsync(request.CityId, cancellationToken)
            ?? throw new NotFoundException($"City '{request.CityId}' was not found.");

        carRental.UpdateDetails(
            carRental.Id,
            city.Id,
            request.CompanyName,
            request.CompanyNameArabic,
            request.Description,
            request.Address,
            request.PhoneNumber,
            request.DailyRateStartingFrom,
            request.HasDriverOption,
            new GeoLocation(request.Latitude, request.Longitude));

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return carRental.ToDto();
    }
}
