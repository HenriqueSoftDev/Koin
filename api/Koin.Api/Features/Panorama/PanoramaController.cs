using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Features.Panorama;

[ApiController]
[Authorize]
[Route("panorama")]
[Produces("application/json")]
public class PanoramaController : ControllerBase
{
    private readonly IPanoramaService _service;

    public PanoramaController(IPanoramaService service) => _service = service;

    /// <summary>Consolidação anual (ex.: /panorama?ano=2026).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PanoramaResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<PanoramaResponse>> Get([FromQuery, Range(1, 9999)] int ano, CancellationToken ct)
        => Ok(await _service.GetAsync(ano, ct));
}
