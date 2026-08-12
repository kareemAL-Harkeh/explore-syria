using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using Explorer.Application.Regions.Queries;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;
using Explorer.Domain.Regions.Entities;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RegionsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IRegionRepository _repository;

    public RegionsController(IMediator mediator, IRegionRepository repository)
    {
        _mediator = mediator;
        _repository = repository;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<RegionDto>>> GetAll()
    {
        var regions = await _mediator.Send(new GetAllRegionsQuery());
        return Ok(regions);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<RegionDto>> GetById(string id)
    {
        var region = await _mediator.Send(new GetRegionByIdQuery(id));
        if (region is null)
            return NotFound();

        return Ok(region);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] RegionDto input)
    {
        var id = string.IsNullOrWhiteSpace(input.Id) ? Guid.NewGuid().ToString() : input.Id;
        var region = Region.Create(id, input.Name, input.NameArabic, input.Description, input.Highlights ?? Array.Empty<string>(), input.ImageUrl);
        await _repository.AddAsync(region);
        return CreatedAtAction(nameof(GetById), new { id = region.Id }, input);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] RegionDto input)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return NotFound();

        var region = Region.Create(id, input.Name, input.NameArabic, input.Description, input.Highlights ?? Array.Empty<string>(), input.ImageUrl);
        await _repository.UpdateAsync(region);
        return NoContent();
    }

    [Authorize(Roles = "Admin")]    
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return NotFound();
        await _repository.DeleteAsync(id);
        return NoContent();
    }
}
