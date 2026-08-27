using Koin.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Controllers;

[ApiController]
[Route("health")]
public class HealthController : ControllerBase
{
    private readonly KoinDbContext _db;
    private readonly IConfiguration _config;

    public HealthController(KoinDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    /// <summary>Liveness: responde se a API esta de pe.</summary>
    [HttpGet]
    public IActionResult Get() =>
        Ok(new { status = "ok", service = "koin-api", time = DateTime.UtcNow });

    /// <summary>Readiness: verifica a conexao com o banco (Supabase).</summary>
    [HttpGet("db")]
    public async Task<IActionResult> Database()
    {
        if (string.IsNullOrWhiteSpace(_config.GetConnectionString("Default")))
            return StatusCode(503, new { status = "error", database = "not_configured" });

        try
        {
            var canConnect = await _db.Database.CanConnectAsync();
            return canConnect
                ? Ok(new { status = "ok", database = "connected" })
                : StatusCode(503, new { status = "error", database = "unreachable" });
        }
        catch
        {
            return StatusCode(503, new { status = "error", database = "unreachable" });
        }
    }
}
