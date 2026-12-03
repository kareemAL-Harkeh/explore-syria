using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using Explorer.Application.Cities.Commands;
using Explorer.Application.Cities.Queries;
using Explorer.Application.Mappings;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CitiesController : ControllerBase
{
    private readonly IMediator _mediator;

    public CitiesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<CityDto>>> GetAll(CancellationToken cancellationToken)
    {
        var cities = await _mediator.Send(new GetAllCitiesQuery(), cancellationToken);
        return Ok(cities);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<CityDto>> GetById(string id, CancellationToken cancellationToken)
    {
        var city = await _mediator.Send(new GetCityByIdQuery(id), cancellationToken);
        return city is null ? NotFound() : Ok(city);
    }

    [HttpGet("region/{regionId}")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<CityDto>>> GetByRegion(string regionId, CancellationToken cancellationToken)
    {
        var cities = await _mediator.Send(new GetCitiesByRegionIdQuery(regionId), cancellationToken);
        return Ok(cities);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCityCommand command, CancellationToken cancellationToken)
    {
        var cityId = await _mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = cityId }, new { id = cityId });
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateCityCommand command, CancellationToken cancellationToken)
    {
        if (id != command.Id) return BadRequest("Mismatched City ID.");

        await _mediator.Send(command, cancellationToken);
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteCityCommand(id), cancellationToken);
        return NoContent();
    }
}