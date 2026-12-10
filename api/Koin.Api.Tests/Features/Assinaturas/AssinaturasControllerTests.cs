using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Assinaturas;
using Koin.Api.Tests.Support;
using Microsoft.AspNetCore.Mvc;

namespace Koin.Api.Tests.Features.Assinaturas;

public class AssinaturasControllerTests
{
    private const string UserA = "user-a";
    private static readonly DateOnly Hoje = DateOnly.FromDateTime(DateTime.UtcNow);
    private static DateOnly CompAtual => new(Hoje.Year, Hoje.Month, 1);

    private static AssinaturasController ControllerFor(KoinDbContext db, string userId) =>
        new(new AssinaturaService(db, new StubCurrentUser(userId)));

    private static Guid SeedAssinatura(KoinDbContext db, string userId)
    {
        var cartao = new Cartao { UserId = userId, Nome = "Nubank", Cor = "#7c5ce0", Limite = 7100, DiaFechamento = 29, DiaVencimento = 6 };
        db.Cartoes.Add(cartao);
        var recId = Guid.NewGuid();
        for (var i = 0; i < 12; i++)
        {
            db.Lancamentos.Add(new Lancamento
            {
                UserId = userId,
                CartaoId = cartao.Id,
                RecorrenciaId = recId,
                Recorrente = true,
                Data = CompAtual.AddMonths(i),
                Descricao = "Netflix",
                Valor = 30m,
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
            });
        }
        db.SaveChanges();
        return recId;
    }

    [Fact]
    public async Task List_retorna_Ok_com_as_assinaturas()
    {
        using var db = TestDb.Create();
        SeedAssinatura(db, UserA);

        var result = await ControllerFor(db, UserA).List(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var lista = Assert.IsAssignableFrom<IReadOnlyList<AssinaturaResponse>>(ok.Value);
        Assert.Single(lista);
    }

    [Fact]
    public async Task Reajustar_retorna_NoContent()
    {
        using var db = TestDb.Create();
        var recId = SeedAssinatura(db, UserA);

        var result = await ControllerFor(db, UserA)
            .Reajustar(recId, new ReajustarAssinaturaRequest { Valor = 45m, APartirDe = CompAtual }, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
    }

    [Fact]
    public async Task Editar_retorna_NoContent_e_aplica_a_toda_a_serie()
    {
        using var db = TestDb.Create();
        var recId = SeedAssinatura(db, UserA);
        var mercadoPago = new Cartao { UserId = UserA, Nome = "Mercado Pago", Cor = "#00b1ea", Limite = 2000, DiaFechamento = 10, DiaVencimento = 17 };
        db.Cartoes.Add(mercadoPago);
        db.SaveChanges();

        var result = await ControllerFor(db, UserA)
            .Editar(recId, new EditarAssinaturaRequest { Descricao = "Spotify", CartaoId = mercadoPago.Id }, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
        Assert.Equal(12, db.Lancamentos.Count(l => l.RecorrenciaId == recId && l.CartaoId == mercadoPago.Id && l.Descricao == "Spotify"));
    }

    [Fact]
    public async Task Renovar_retorna_NoContent_e_gera_mais_12()
    {
        using var db = TestDb.Create();
        var recId = SeedAssinatura(db, UserA);

        var result = await ControllerFor(db, UserA).Renovar(recId, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
        Assert.Equal(24, db.Lancamentos.Count(l => l.RecorrenciaId == recId));
    }

    [Fact]
    public async Task Encerrar_retorna_NoContent()
    {
        using var db = TestDb.Create();
        var recId = SeedAssinatura(db, UserA);

        var result = await ControllerFor(db, UserA).Encerrar(recId, CompAtual, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
    }
}
