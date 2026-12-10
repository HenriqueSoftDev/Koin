using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Features.Assinaturas;

[ApiController]
[Authorize]
[Route("assinaturas")]
[Produces("application/json")]
public class AssinaturasController : ControllerBase
{
    private readonly IAssinaturaService _service;

    public AssinaturasController(IAssinaturaService service) => _service = service;

    /// <summary>Lista as assinaturas (recorrências de cartão) do usuário.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<AssinaturaResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<AssinaturaResponse>>> List(CancellationToken ct)
        => Ok(await _service.ListAsync(ct));

    /// <summary>Reajusta o valor a partir de uma competência (ex.: assinatura subiu de preço).</summary>
    [HttpPatch("{id:guid}/valor")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Reajustar(Guid id, ReajustarAssinaturaRequest request, CancellationToken ct)
    {
        await _service.ReajustarAsync(id, request, ct);
        return NoContent();
    }

    /// <summary>Corrige descrição, cartão e categoria de toda a assinatura (ex.: cartão lançado errado).</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Editar(Guid id, EditarAssinaturaRequest request, CancellationToken ct)
    {
        await _service.EditarAsync(id, request, ct);
        return NoContent();
    }

    /// <summary>Renova por mais 12 meses após a última cobrança.</summary>
    [HttpPost("{id:guid}/renovar")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Renovar(Guid id, CancellationToken ct)
    {
        await _service.RenovarAsync(id, ct);
        return NoContent();
    }

    /// <summary>Encerra a assinatura a partir de uma competência (default: mês atual); mantém o histórico.</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Encerrar(Guid id, [FromQuery] DateOnly? aPartirDe, CancellationToken ct)
    {
        var hoje = DateOnly.FromDateTime(DateTime.UtcNow);
        await _service.EncerrarAsync(id, aPartirDe ?? new DateOnly(hoje.Year, hoje.Month, 1), ct);
        return NoContent();
    }
}
