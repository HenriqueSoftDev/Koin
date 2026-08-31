using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Controllers;

/// <summary>
/// Endpoint de verificacao da autenticacao. Exige um JWT valido do Supabase
/// no header Authorization: Bearer &lt;token&gt;. Sem token -> 401.
/// Serve de prova de que o middleware valida o token; sera removido/substituido
/// quando as rotas reais surgirem.
/// </summary>
[ApiController]
[Route("me")]
[Authorize]
public class MeController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier); // sub
        var email = User.FindFirstValue("email");
        var role = User.FindFirstValue("role");

        return Ok(new
        {
            userId,
            email,
            role,
            authenticated = User.Identity?.IsAuthenticated ?? false,
        });
    }
}
