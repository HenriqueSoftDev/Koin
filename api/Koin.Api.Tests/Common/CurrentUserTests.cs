using System.Security.Claims;
using Koin.Api.Common;
using Microsoft.AspNetCore.Http;

namespace Koin.Api.Tests.Common;

public class CurrentUserTests
{
    private static CurrentUser ComClaims(params Claim[] claims)
    {
        var ctx = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(claims, "test")) };
        return new CurrentUser(new HttpContextAccessor { HttpContext = ctx });
    }

    [Fact]
    public void Id_deve_vir_do_NameIdentifier()
    {
        var atual = ComClaims(new Claim(ClaimTypes.NameIdentifier, "user-123"));
        Assert.Equal("user-123", atual.Id);
    }

    [Fact]
    public void Id_deve_cair_para_a_claim_sub_quando_nao_ha_NameIdentifier()
    {
        var atual = ComClaims(new Claim("sub", "user-sub"));
        Assert.Equal("user-sub", atual.Id);
    }

    [Fact]
    public void Sem_claim_de_usuario_deve_lancar()
    {
        var atual = ComClaims();
        Assert.Throws<InvalidOperationException>(() => atual.Id);
    }
}
