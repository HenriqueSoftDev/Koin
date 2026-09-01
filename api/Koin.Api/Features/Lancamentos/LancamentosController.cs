using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Features.Lancamentos;

[ApiController]
[Authorize]
[Route("lancamentos")]
[Produces("application/json")]
public class LancamentosController : ControllerBase
{
    private readonly ILancamentoService _service;

    public LancamentosController(ILancamentoService service) => _service = service;

    /// <summary>Lista os lançamentos de um mês (ex.: /lancamentos?ano=2026&mes=8).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<LancamentoResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<LancamentoResponse>>> List(
        [FromQuery, Range(1, 9999)] int ano,
        [FromQuery, Range(1, 12)] int mes,
        CancellationToken ct)
        => Ok(await _service.ListByMonthAsync(ano, mes, ct));

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(LancamentoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LancamentoResponse>> Get(Guid id, CancellationToken ct)
        => Ok(await _service.GetByIdAsync(id, ct));

    [HttpPost]
    [ProducesResponseType(typeof(LancamentoResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LancamentoResponse>> Create(CreateLancamentoRequest request, CancellationToken ct)
    {
        var created = await _service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(List), new { ano = created.Data.Year, mes = created.Data.Month }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(LancamentoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LancamentoResponse>> Update(Guid id, UpdateLancamentoRequest request, CancellationToken ct)
        => Ok(await _service.UpdateAsync(id, request, ct));

    /// <summary>Marca a despesa como paga/pendente.</summary>
    [HttpPatch("{id:guid}/pago")]
    [ProducesResponseType(typeof(LancamentoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LancamentoResponse>> SetPago(Guid id, SetPagoRequest request, CancellationToken ct)
        => Ok(await _service.SetPagoAsync(id, request.Pago, ct));

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteAsync(id, ct);
        return NoContent();
    }
}
