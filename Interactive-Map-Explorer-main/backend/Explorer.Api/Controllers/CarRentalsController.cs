using Explorer.Application.CarRentals.Commands;
using Explorer.Application.CarRentals.Queries;
using Explorer.Application.Mappings;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[Route("api")]
[Authorize]
public class CarRentalsController : BaseApiController
{
    public CarRentalsController(IMediator sender) : base(sender)
    {
    }

    [HttpGet("cities/{cityId}/car-rentals")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<CarRentalDto>>> GetByCity(string cityId, CancellationToken cancellationToken)
    {
        var carRentals = await Sender.Send(new GetCarRentalsByCityQuery(cityId), cancellationToken);
        return Ok(carRentals);
    }

    [HttpPost("car-rentals")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<CarRentalDto>> Create([FromBody] CreateCarRentalCommand command, CancellationToken cancellationToken)
    {
        var carRental = await Sender.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetByCity), new { cityId = carRental.CityId }, carRental);
    }
}
