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

    [HttpPut("car-rentals/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<CarRentalDto>> Update(string id, [FromBody] UpdateCarRentalCommand command, CancellationToken cancellationToken)
    {
        if (id != command.Id) return BadRequest(new { message = "Mismatched CarRental ID." });

        var carRental = await Sender.Send(command, cancellationToken);
        return Ok(carRental);
    }

    [HttpDelete("car-rentals/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await Sender.Send(new DeleteCarRentalCommand(id), cancellationToken);
        return NoContent();
    }
}
