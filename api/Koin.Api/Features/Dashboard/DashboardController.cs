using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Features.Dashboard;

[ApiController]
[Authorize]
[Route("dashboard")]
[Produces("application/json")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _service;

    public DashboardController(IDashboardService service) => _service = service;

    /// <summary>Resumo do mês (ex.: /dashboard?ano=2026&mes=8).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(DashboardResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<DashboardResponse>> Get(
        [FromQuery, Range(1, 9999)] int ano,
        [FromQuery, Range(1, 12)] int mes,
        CancellationToken ct)
        => Ok(await _service.GetAsync(ano, mes, ct));
}
