using System.Security.Claims;

namespace Koin.Api.Common;

/// <summary>
/// Resolve o usuário logado a partir das claims do JWT. Lê `sub` (mapeado para
/// NameIdentifier). Lança se chamado fora de um contexto autenticado — o que não
/// deve ocorrer, pois as rotas exigem [Authorize].
/// </summary>
public class CurrentUser : ICurrentUser
{
    private readonly IHttpContextAccessor _accessor;

    public CurrentUser(IHttpContextAccessor accessor) => _accessor = accessor;

    public string Id
    {
        get
        {
            var user = _accessor.HttpContext?.User;
            var id = user?.FindFirstValue(ClaimTypes.NameIdentifier)
                     ?? user?.FindFirstValue("sub");

            if (string.IsNullOrWhiteSpace(id))
                throw new InvalidOperationException("Usuário não autenticado.");

            return id;
        }
    }
}
