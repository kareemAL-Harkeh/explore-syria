using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using Explorer.Application.Regions.Queries;
using Explorer.Application.Regions.Commands;
using Explorer.Application.Mappings;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RegionsController : ControllerBase
{
    private readonly IMediator _mediator;

    public RegionsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<RegionDto>>> GetAll(CancellationToken cancellationToken)
    {
        var regions = await _mediator.Send(new GetAllRegionsQuery(), cancellationToken);
        return Ok(regions);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<RegionDto>> GetById(string id, CancellationToken cancellationToken)
    {
        var region = await _mediator.Send(new GetRegionByIdQuery(id), cancellationToken);
        return region is null ? NotFound() : Ok(region);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRegionCommand command, CancellationToken cancellationToken)
    {
        var regionId = await _mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = regionId }, new { id = regionId });
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateRegionCommand command, CancellationToken cancellationToken)
    {
        if (id != command.Id) return BadRequest("Mismatched Region ID.");

        await _mediator.Send(command, cancellationToken);
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteRegionCommand(id), cancellationToken);
        return NoContent();
    }
}