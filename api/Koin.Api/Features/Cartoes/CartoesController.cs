using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Features.Cartoes;

[ApiController]
[Authorize]
[Route("cartoes")]
[Produces("application/json")]
public class CartoesController : ControllerBase
{
    private readonly ICartaoService _service;

    public CartoesController(ICartaoService service) => _service = service;

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<CartaoResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<CartaoResponse>>> List(CancellationToken ct)
        => Ok(await _service.ListAsync(ct));

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(CartaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CartaoResponse>> Get(Guid id, CancellationToken ct)
        => Ok(await _service.GetAsync(id, ct));

    /// <summary>Fatura de um mês do cartão (ex.: /cartoes/{id}/fatura?ano=2026&mes=8).</summary>
    [HttpGet("{id:guid}/fatura")]
    [ProducesResponseType(typeof(FaturaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<FaturaResponse>> Fatura(
        Guid id,
        [FromQuery, Range(1, 9999)] int ano,
        [FromQuery, Range(1, 12)] int mes,
        CancellationToken ct)
        => Ok(await _service.GetFaturaAsync(id, ano, mes, ct));

    /// <summary>Compras parceladas do cartão (agrupadas por compra), com detecção de parcelas faltantes.</summary>
    [HttpGet("{id:guid}/compras")]
    [ProducesResponseType(typeof(IReadOnlyList<CompraResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<CompraResponse>>> Compras(Guid id, CancellationToken ct)
        => Ok(await _service.ListComprasAsync(id, ct));

    /// <summary>Recompõe as parcelas faltantes de uma compra (ex.: alguma foi excluída por engano).</summary>
    [HttpPost("{id:guid}/compras/{compraId:guid}/recompor")]
    [ProducesResponseType(typeof(RecomporCompraResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RecomporCompraResponse>> Recompor(Guid id, Guid compraId, CancellationToken ct)
        => Ok(await _service.RecomporCompraAsync(id, compraId, ct));

    [HttpPost]
    [ProducesResponseType(typeof(CartaoResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CartaoResponse>> Create(CreateCartaoRequest request, CancellationToken ct)
    {
        var created = await _service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(CartaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CartaoResponse>> Update(Guid id, UpdateCartaoRequest request, CancellationToken ct)
        => Ok(await _service.UpdateAsync(id, request, ct));

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteAsync(id, ct);
        return NoContent();
    }
}
