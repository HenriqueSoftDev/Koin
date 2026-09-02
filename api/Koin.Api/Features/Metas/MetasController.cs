using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Features.Metas;

[ApiController]
[Authorize]
[Route("metas")]
[Produces("application/json")]
public class MetasController : ControllerBase
{
    private readonly IMetaService _service;

    public MetasController(IMetaService service) => _service = service;

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<MetaResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<MetaResponse>>> List(CancellationToken ct)
        => Ok(await _service.ListAsync(ct));

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(MetaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MetaResponse>> Get(Guid id, CancellationToken ct)
        => Ok(await _service.GetAsync(id, ct));

    [HttpPost]
    [ProducesResponseType(typeof(MetaResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MetaResponse>> Create(CreateMetaRequest request, CancellationToken ct)
    {
        var created = await _service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(MetaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MetaResponse>> Update(Guid id, UpdateMetaRequest request, CancellationToken ct)
        => Ok(await _service.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteAsync(id, ct);
        return NoContent();
    }

    /// <summary>Registra um aporte na meta.</summary>
    [HttpPost("{id:guid}/aportes")]
    [ProducesResponseType(typeof(MetaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MetaResponse>> AddAporte(Guid id, CreateAporteRequest request, CancellationToken ct)
        => Ok(await _service.AddAporteAsync(id, request, ct));

    /// <summary>Edita um aporte (valor/data).</summary>
    [HttpPut("{id:guid}/aportes/{aporteId:guid}")]
    [ProducesResponseType(typeof(MetaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MetaResponse>> UpdateAporte(Guid id, Guid aporteId, CreateAporteRequest request, CancellationToken ct)
        => Ok(await _service.UpdateAporteAsync(id, aporteId, request, ct));

    /// <summary>Remove um aporte da meta.</summary>
    [HttpDelete("{id:guid}/aportes/{aporteId:guid}")]
    [ProducesResponseType(typeof(MetaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MetaResponse>> DeleteAporte(Guid id, Guid aporteId, CancellationToken ct)
        => Ok(await _service.DeleteAporteAsync(id, aporteId, ct));
}
