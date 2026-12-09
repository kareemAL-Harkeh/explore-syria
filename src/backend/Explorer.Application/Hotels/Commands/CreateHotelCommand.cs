using Explorer.Application.Common;
using Explorer.Application.Mappings;
using Explorer.Domain.Common.Exceptions;
using Explorer.Domain.Common.Interfaces;
using Explorer.Domain.Common.ValueObjects;
using Explorer.Domain.Hotels.Entities;
using Explorer.Domain.Hotels.Repositories;
using FluentValidation;
using MediatR;

namespace Explorer.Application.Hotels.Commands;

public record CreateHotelCommand(
    string? Id,
    string CityId,
    string Name,
    string NameArabic,
    string Description,
    int StarRating,
    string Address,
    string PhoneNumber,
    decimal PricePerNight,
    double Latitude,
    double Longitude,
    string? ImageUrl = null) : IRequest<HotelDto>;

public class CreateHotelCommandValidator : AbstractValidator<CreateHotelCommand>
{
    public CreateHotelCommandValidator()
    {
        RuleFor(x => x.CityId)
            .NotEmpty().WithMessage("CityId is required.");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Hotel name is required.");

        RuleFor(x => x.NameArabic)
            .NotEmpty().WithMessage("Hotel Arabic name is required.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required.");

        RuleFor(x => x.StarRating)
            .InclusiveBetween(1, 5).WithMessage("StarRating must be between 1 and 5.");

        RuleFor(x => x.Address)
            .NotEmpty().WithMessage("Address is required.");

        RuleFor(x => x.PhoneNumber)
            .NotEmpty().WithMessage("PhoneNumber is required.");

        RuleFor(x => x.PricePerNight)
            .GreaterThanOrEqualTo(0).WithMessage("PricePerNight cannot be negative.");

        RuleFor(x => x.Latitude)
            .InclusiveBetween(-90, 90).WithMessage("Latitude must be between -90 and 90 degrees.");

        RuleFor(x => x.Longitude)
            .InclusiveBetween(-180, 180).WithMessage("Longitude must be between -180 and 180 degrees.");

        RuleFor(x => x.ImageUrl)
            .Must(ImageUrlRules.IsValid).WithMessage("Image URL must be an uploaded image path or an http(s) address (max 500 characters).");
    }
}

public class CreateHotelCommandHandler : IRequestHandler<CreateHotelCommand, HotelDto>
{
    private readonly IUnitOfWork _unitOfWork;

    public CreateHotelCommandHandler(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<HotelDto> Handle(CreateHotelCommand request, CancellationToken cancellationToken)
    {
        var city = await _unitOfWork.Cities.GetByIdAsync(request.CityId, cancellationToken)
            ?? throw new NotFoundException($"City '{request.CityId}' was not found.");

        var hotelId = string.IsNullOrWhiteSpace(request.Id) ? Guid.NewGuid().ToString() : request.Id;
        var geoLocation = new GeoLocation(request.Latitude, request.Longitude);

        var hotel = Hotel.Create(
            hotelId,
            city.Id,
            request.Name,
            request.NameArabic,
            request.Description,
            request.StarRating,
            request.Address,
            request.PhoneNumber,
            request.PricePerNight,
            geoLocation,
            request.ImageUrl);

        await _unitOfWork.Hotels.AddAsync(hotel, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return hotel.ToDto();
    }
}
