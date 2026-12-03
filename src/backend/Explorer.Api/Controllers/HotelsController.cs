using Explorer.Application.Hotels.Commands;
using Explorer.Application.Hotels.Queries;
using Explorer.Application.Mappings;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[Route("api")]
[Authorize]
public class HotelsController : BaseApiController
{
    public HotelsController(IMediator sender) : base(sender)
    {
    }

    [HttpGet("cities/{cityId}/hotels")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<HotelDto>>> GetByCity(string cityId, CancellationToken cancellationToken)
    {
        var hotels = await Sender.Send(new GetHotelsByCityQuery(cityId), cancellationToken);
        return Ok(hotels);
    }

    [HttpPost("hotels")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<HotelDto>> Create([FromBody] CreateHotelCommand command, CancellationToken cancellationToken)
    {
        var hotel = await Sender.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetByCity), new { cityId = hotel.CityId }, hotel);
    }

    [HttpPut("hotels/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<HotelDto>> Update(string id, [FromBody] UpdateHotelCommand command, CancellationToken cancellationToken)
    {
        if (id != command.Id) return BadRequest(new { message = "Mismatched Hotel ID." });

        var hotel = await Sender.Send(command, cancellationToken);
        return Ok(hotel);
    }

    [HttpDelete("hotels/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await Sender.Send(new DeleteHotelCommand(id), cancellationToken);
        return NoContent();
    }
}
