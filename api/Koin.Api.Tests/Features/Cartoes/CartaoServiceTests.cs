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

    // --- Recomposição de parcelas ---

    /// <summary>Semeia uma compra parcelada (competências mensais consecutivas, dia 10), opcionalmente omitindo parcelas.</summary>
    private static Guid SeedParcelamento(KoinDbContext db, string userId, Guid cartaoId, int total, params int[] omitir)
    {
        var compraId = Guid.NewGuid();
        for (var i = 1; i <= total; i++)
        {
            if (omitir.Contains(i)) continue;
            db.Lancamentos.Add(new Lancamento
            {
                UserId = userId,
                CartaoId = cartaoId,
                CompraId = compraId,
                Data = new DateOnly(2026, i, 10),
                Descricao = "Geladeira",
                Valor = i == 1 ? 34m : 33m,
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
                ParcelaAtual = i,
                ParcelaTotal = total,
            });
        }
        db.SaveChanges();
        return compraId;
    }

    [Fact]
    public async Task RecomporCompraAsync_deve_recriar_a_parcela_faltante_com_numero_data_e_valor_corretos()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        var compraId = SeedParcelamento(db, UserA, cartao.Id, total: 3, omitir: 3);

        var resultado = await ServiceFor(db, UserA).RecomporCompraAsync(cartao.Id, compraId);

        Assert.Equal(1, resultado.Restauradas);
        Assert.Equal(new[] { 3 }, resultado.Numeros);

        var recriada = db.Lancamentos.Single(l => l.CompraId == compraId && l.ParcelaAtual == 3);
        Assert.Equal(new DateOnly(2026, 3, 10), recriada.Data);
        Assert.Equal(33m, recriada.Valor);
        Assert.Equal(3, recriada.ParcelaTotal);
        Assert.Equal(cartao.Id, recriada.CartaoId);
        Assert.Equal(ClasseSaida.Cartao, recriada.Classe);
        Assert.Equal(FormaPagamento.Cartao, recriada.FormaPagamento);
    }

    [Fact]
    public async Task RecomporCompraAsync_compra_completa_nao_cria_nada()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        var compraId = SeedParcelamento(db, UserA, cartao.Id, total: 3);

        var resultado = await ServiceFor(db, UserA).RecomporCompraAsync(cartao.Id, compraId);

        Assert.Equal(0, resultado.Restauradas);
        Assert.Equal(3, db.Lancamentos.Count(l => l.CompraId == compraId));
    }

    [Fact]
    public async Task ListComprasAsync_deve_apontar_as_parcelas_faltantes()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        SeedParcelamento(db, UserA, cartao.Id, total: 3, omitir: 2);

        var compras = await ServiceFor(db, UserA).ListComprasAsync(cartao.Id);

        var compra = Assert.Single(compras);
        Assert.False(compra.Completa);
        Assert.Equal(new[] { 2 }, compra.Faltantes);
        Assert.Equal(2, compra.ParcelasPresentes);
        Assert.Equal(3, compra.ParcelaTotal);
        Assert.Equal(33m, compra.ValorParcela);
    }

    [Fact]
    public async Task RecomporCompraAsync_de_cartao_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoB = SeedCartao(db, UserB);
        var compraId = SeedParcelamento(db, UserB, cartaoB.Id, total: 3, omitir: 2);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).RecomporCompraAsync(cartaoB.Id, compraId));
    }

    // --- CRUD ---

    [Fact]
    public async Task CreateAsync_deve_persistir_o_cartao_e_aparar_espacos()
    {
        using var db = TestDb.Create();
        var criado = await ServiceFor(db, UserA).CreateAsync(
            new CreateCartaoRequest("  Nubank  ", " #7c5ce0 ", 7100m, 29, 6));

        Assert.Equal("Nubank", criado.Nome);
        Assert.Equal("#7c5ce0", criado.Cor);
        Assert.Equal(7100m, criado.Limite);
        Assert.Equal(29, criado.DiaFechamento);
        Assert.Equal(UserA, Assert.Single(db.Cartoes).UserId);
    }

    [Fact]
    public async Task GetAsync_deve_retornar_o_cartao_do_usuario()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);

        var achado = await ServiceFor(db, UserA).GetAsync(cartao.Id);

        Assert.Equal(cartao.Nome, achado.Nome);
    }

    [Fact]
    public async Task GetAsync_de_cartao_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var deB = SeedCartao(db, UserB);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).GetAsync(deB.Id));
    }

    [Fact]
    public async Task UpdateAsync_deve_alterar_os_campos_do_cartao()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);

        var atualizado = await ServiceFor(db, UserA).UpdateAsync(cartao.Id,
            new UpdateCartaoRequest("Nubank Ultravioleta", "#4f5bd5", 12000m, 2, 8));

        Assert.Equal("Nubank Ultravioleta", atualizado.Nome);
        Assert.Equal(12000m, atualizado.Limite);
        Assert.Equal(2, atualizado.DiaFechamento);
    }

    [Fact]
    public async Task DeleteAsync_deve_remover_o_cartao()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);

        await ServiceFor(db, UserA).DeleteAsync(cartao.Id);

        Assert.Empty(db.Cartoes);
    }

    [Fact]
    public async Task DeleteAsync_de_cartao_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var deB = SeedCartao(db, UserB);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).DeleteAsync(deB.Id));
    }
}
