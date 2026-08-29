using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using Explorer.Application.Places.Queries;
using Explorer.Application.Mappings;
using Explorer.Domain.Repositories;
using Explorer.Domain.Places.Entities;

namespace Explorer.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlacesController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IPlaceRepository _repository;

    public PlacesController(IMediator mediator, IPlaceRepository repository)
    {
        _mediator = mediator;
        _repository = repository;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<PlaceDto>>> GetAll()
    {
        var places = await _mediator.Send(new GetAllPlacesQuery());
        return Ok(places);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<PlaceDto>> GetById(string id)
    {
        var place = await _mediator.Send(new GetPlaceByIdQuery(id));
        if (place is null)
            return NotFound();

        return Ok(place);
    }

    [HttpGet("region/{regionId}")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<PlaceDto>>> GetByRegion(string regionId)
    {
        var places = await _mediator.Send(new GetPlacesByRegionIdQuery(regionId));
        return Ok(places);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] PlaceDto input)
    {
        var id = string.IsNullOrWhiteSpace(input.Id) ? Guid.NewGuid().ToString() : input.Id;
        var place = Place.Create(id, input.RegionId, input.CityId, input.Name, input.NameArabic, input.Description, input.Category ?? "general", input.ImageUrl);
        await _repository.AddAsync(place);
        return CreatedAtAction(nameof(GetById), new { id = place.Id }, input);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] PlaceDto input)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return NotFound();

        var place = Place.Create(id, input.RegionId, input.CityId, input.Name, input.NameArabic, input.Description, input.Category ?? "general", input.ImageUrl);
        await _repository.UpdateAsync(place);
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
