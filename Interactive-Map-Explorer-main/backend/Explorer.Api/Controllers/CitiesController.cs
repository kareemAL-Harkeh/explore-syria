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
    public async Task<ActionResult<IEnumerable<CityDto>>> GetAll()
    {
        var cities = await _mediator.Send(new GetAllCitiesQuery());
        return Ok(cities);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<CityDto>> GetById(string id)
    {
        var city = await _mediator.Send(new GetCityByIdQuery(id));
        if (city is null)
            return NotFound();

        return Ok(city);
    }

    [HttpGet("region/{regionId}")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<CityDto>>> GetByRegion(string regionId)
    {
        var cities = await _mediator.Send(new GetCitiesByRegionIdQuery(regionId));
        return Ok(cities);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CityDto input)
    {
        var created = await _mediator.Send(new CreateCityCommand(input));
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] CityDto input)
    {
        var updated = await _mediator.Send(new UpdateCityCommand(id, input));
        if (updated is null) return NotFound();

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var deleted = await _mediator.Send(new DeleteCityCommand(id));
        if (!deleted) return NotFound();

        return NoContent();
    }
}
