using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using Explorer.Application.Places.Queries;
using Explorer.Application.Places.Commands;
using Explorer.Application.Mappings;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlacesController : ControllerBase
{
    private readonly IMediator _mediator;

    public PlacesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<PlaceDto>>> GetAll(CancellationToken cancellationToken)
    {
        var places = await _mediator.Send(new GetAllPlacesQuery(), cancellationToken);
        return Ok(places);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<PlaceDto>> GetById(string id, CancellationToken cancellationToken)
    {
        var place = await _mediator.Send(new GetPlaceByIdQuery(id), cancellationToken);
        return place is null ? NotFound() : Ok(place);
    }

    [HttpGet("region/{regionId}")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<PlaceDto>>> GetByRegion(string regionId, CancellationToken cancellationToken)
    {
        var places = await _mediator.Send(new GetPlacesByRegionIdQuery(regionId), cancellationToken);
        return Ok(places);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePlaceCommand command, CancellationToken cancellationToken)
    {
        var placeId = await _mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = placeId }, new { id = placeId });
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdatePlaceCommand command, CancellationToken cancellationToken)
    {
        if (id != command.Id) return BadRequest("Mismatched Place ID.");

        await _mediator.Send(command, cancellationToken);
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeletePlaceCommand(id), cancellationToken);
        return NoContent();
    }
}