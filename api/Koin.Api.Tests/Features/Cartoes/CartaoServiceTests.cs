using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Cartoes;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Cartoes;

public class CartaoServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    private static CartaoService ServiceFor(KoinDbContext db, string userId) =>
        new(db, new StubCurrentUser(userId));

    private static Cartao SeedCartao(KoinDbContext db, string userId)
    {
        var c = new Cartao { UserId = userId, Nome = "Nubank", Cor = "#7c5ce0", Limite = 4000, DiaFechamento = 28, DiaVencimento = 5 };
        db.Cartoes.Add(c);
        db.SaveChanges();
        return c;
    }

    [Fact]
    public async Task GetFaturaAsync_deve_somar_os_lancamentos_do_mes_do_cartao()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        db.Lancamentos.AddRange(
            new Lancamento { UserId = UserA, CartaoId = cartao.Id, Data = new DateOnly(2026, 8, 6), Descricao = "Notebook", Valor = 200, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Cartao },
            new Lancamento { UserId = UserA, CartaoId = cartao.Id, Data = new DateOnly(2026, 8, 14), Descricao = "Tênis", Valor = 150, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Cartao },
            new Lancamento { UserId = UserA, CartaoId = cartao.Id, Data = new DateOnly(2026, 9, 2), Descricao = "Outro mês", Valor = 999, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Cartao });
        await db.SaveChangesAsync();

        var fatura = await ServiceFor(db, UserA).GetFaturaAsync(cartao.Id, 2026, 8);

        Assert.Equal(2, fatura.Itens.Count);
        Assert.Equal(350, fatura.Total);
    }

    [Fact]
    public async Task GetFaturaAsync_de_cartao_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoB = SeedCartao(db, UserB);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).GetFaturaAsync(cartaoB.Id, 2026, 8));
    }

    [Fact]
    public async Task ListAsync_deve_retornar_apenas_cartoes_do_usuario()
    {
        using var db = TestDb.Create();
        SeedCartao(db, UserA);
        SeedCartao(db, UserB);

        var lista = await ServiceFor(db, UserA).ListAsync();

        Assert.Single(lista);
    }
}
