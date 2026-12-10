using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Assinaturas;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Assinaturas;

public class AssinaturaServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    private static readonly DateOnly Hoje = DateOnly.FromDateTime(DateTime.UtcNow);
    private static DateOnly CompAtual => new(Hoje.Year, Hoje.Month, 1);

    private static AssinaturaService ServiceFor(KoinDbContext db, string userId) =>
        new(db, new StubCurrentUser(userId));

    private static Cartao SeedCartao(KoinDbContext db, string userId)
    {
        var c = new Cartao { UserId = userId, Nome = "Nubank", Cor = "#7c5ce0", Limite = 7100, DiaFechamento = 29, DiaVencimento = 6 };
        db.Cartoes.Add(c);
        db.SaveChanges();
        return c;
    }

    /// <summary>Semeia uma assinatura: N meses consecutivos de cartão + recorrente, mesmo RecorrenciaId.</summary>
    private static Guid SeedAssinatura(KoinDbContext db, string userId, Guid cartaoId, DateOnly primeira, int meses, decimal valor = 30m, string descricao = "Netflix")
    {
        var recId = Guid.NewGuid();
        for (var i = 0; i < meses; i++)
        {
            db.Lancamentos.Add(new Lancamento
            {
                UserId = userId,
                CartaoId = cartaoId,
                RecorrenciaId = recId,
                Recorrente = true,
                Data = primeira.AddMonths(i),
                Descricao = descricao,
                Valor = valor,
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
            });
        }
        db.SaveChanges();
        return recId;
    }

    [Fact]
    public async Task ListAsync_deve_agrupar_e_calcular_proxima_e_restantes()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        SeedAssinatura(db, UserA, cartao.Id, CompAtual.AddMonths(-2), meses: 12, valor: 30m);

        var assinatura = Assert.Single(await ServiceFor(db, UserA).ListAsync());

        Assert.Equal("Netflix", assinatura.Descricao);
        Assert.Equal(30m, assinatura.ValorMensal);
        Assert.False(assinatura.Expirada);
        Assert.Equal(10, assinatura.OcorrenciasRestantes); // competência atual + 9 futuras
        Assert.Equal(CompAtual, assinatura.ProximaCobranca);
        Assert.Equal("Nubank", assinatura.CartaoNome);
    }

    [Fact]
    public async Task ListAsync_assinatura_toda_no_passado_deve_marcar_expirada()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        SeedAssinatura(db, UserA, cartao.Id, CompAtual.AddMonths(-14), meses: 12);

        var assinatura = Assert.Single(await ServiceFor(db, UserA).ListAsync());

        Assert.True(assinatura.Expirada);
        Assert.Equal(0, assinatura.OcorrenciasRestantes);
        Assert.Null(assinatura.ProximaCobranca);
    }

    [Fact]
    public async Task ReajustarAsync_deve_alterar_valor_a_partir_da_competencia_mantendo_anteriores()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        var recId = SeedAssinatura(db, UserA, cartao.Id, CompAtual.AddMonths(-2), meses: 12, valor: 30m);

        await ServiceFor(db, UserA).ReajustarAsync(recId, new ReajustarAssinaturaRequest { Valor = 40m, APartirDe = CompAtual });

        var serie = db.Lancamentos.Where(l => l.RecorrenciaId == recId).ToList();
        Assert.Equal(10, serie.Count(l => l.Valor == 40m)); // da competência atual em diante
        Assert.Equal(2, serie.Count(l => l.Valor == 30m));  // meses anteriores preservados
    }

    [Fact]
    public async Task EditarAsync_deve_trocar_cartao_descricao_e_categoria_em_toda_a_serie()
    {
        using var db = TestDb.Create();
        var nubank = SeedCartao(db, UserA);
        var mercadoPago = new Cartao { UserId = UserA, Nome = "Mercado Pago", Cor = "#00b1ea", Limite = 2000, DiaFechamento = 10, DiaVencimento = 17 };
        var categoria = new Categoria { UserId = UserA, Nome = "Streaming", Cor = "#e11", Icon = "sparkles", Tipo = TipoCategoria.Despesa };
        db.Cartoes.Add(mercadoPago);
        db.Categorias.Add(categoria);
        db.SaveChanges();
        var recId = SeedAssinatura(db, UserA, nubank.Id, CompAtual.AddMonths(-2), meses: 12, descricao: "Netflx");

        await ServiceFor(db, UserA).EditarAsync(recId, new EditarAssinaturaRequest
        {
            Descricao = "Netflix",
            CartaoId = mercadoPago.Id,
            CategoriaId = categoria.Id,
        });

        var serie = db.Lancamentos.Where(l => l.RecorrenciaId == recId).ToList();
        Assert.Equal(12, serie.Count);
        Assert.All(serie, l =>
        {
            Assert.Equal("Netflix", l.Descricao);
            Assert.Equal(mercadoPago.Id, l.CartaoId);
            Assert.Equal(categoria.Id, l.CategoriaId);
        });
    }

    [Fact]
    public async Task EditarAsync_com_cartao_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoA = SeedCartao(db, UserA);
        var cartaoB = new Cartao { UserId = UserB, Nome = "Alheio", Cor = "#000", Limite = 100, DiaFechamento = 1, DiaVencimento = 8 };
        db.Cartoes.Add(cartaoB);
        db.SaveChanges();
        var recId = SeedAssinatura(db, UserA, cartaoA.Id, CompAtual, meses: 12);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).EditarAsync(recId, new EditarAssinaturaRequest
        {
            Descricao = "Netflix",
            CartaoId = cartaoB.Id,
        }));
    }

    [Fact]
    public async Task EditarAsync_com_categoria_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoA = SeedCartao(db, UserA);
        var categoriaB = new Categoria { UserId = UserB, Nome = "Alheia", Cor = "#000", Icon = "tag", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(categoriaB);
        db.SaveChanges();
        var recId = SeedAssinatura(db, UserA, cartaoA.Id, CompAtual, meses: 12);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).EditarAsync(recId, new EditarAssinaturaRequest
        {
            Descricao = "Netflix",
            CartaoId = cartaoA.Id,
            CategoriaId = categoriaB.Id,
        }));
    }

    [Fact]
    public async Task EditarAsync_de_assinatura_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoB = SeedCartao(db, UserB);
        var recId = SeedAssinatura(db, UserB, cartaoB.Id, CompAtual, meses: 12);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).EditarAsync(recId, new EditarAssinaturaRequest
        {
            Descricao = "Netflix",
            CartaoId = cartaoB.Id,
        }));
    }

    [Fact]
    public async Task RenovarAsync_deve_gerar_mais_12_apos_a_ultima_cobranca()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        var recId = SeedAssinatura(db, UserA, cartao.Id, new DateOnly(2026, 1, 15), meses: 12, valor: 30m);

        await ServiceFor(db, UserA).RenovarAsync(recId);

        var serie = db.Lancamentos.Where(l => l.RecorrenciaId == recId).OrderBy(l => l.Data).ToList();
        Assert.Equal(24, serie.Count);
        Assert.Equal(new DateOnly(2027, 12, 15), serie[^1].Data); // última original (2026-12) + 12
        Assert.All(serie, l => Assert.Equal(30m, l.Valor));
    }

    [Fact]
    public async Task EncerrarAsync_deve_remover_futuras_e_manter_historico()
    {
        using var db = TestDb.Create();
        var cartao = SeedCartao(db, UserA);
        var recId = SeedAssinatura(db, UserA, cartao.Id, CompAtual.AddMonths(-2), meses: 12);

        await ServiceFor(db, UserA).EncerrarAsync(recId, CompAtual);

        var restantes = db.Lancamentos.Where(l => l.RecorrenciaId == recId).ToList();
        Assert.Equal(2, restantes.Count); // só os 2 meses passados
        Assert.All(restantes, l => Assert.True(l.Data < CompAtual));
    }

    [Fact]
    public async Task RenovarAsync_de_assinatura_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoB = SeedCartao(db, UserB);
        var recId = SeedAssinatura(db, UserB, cartaoB.Id, CompAtual, meses: 12);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).RenovarAsync(recId));
    }

    [Fact]
    public async Task ListAsync_nao_inclui_recorrencia_fora_do_cartao()
    {
        using var db = TestDb.Create();
        // Despesa fixa recorrente (sem cartão) não é assinatura.
        db.Lancamentos.Add(new Lancamento
        {
            UserId = UserA, RecorrenciaId = Guid.NewGuid(), Recorrente = true, CartaoId = null,
            Data = CompAtual, Descricao = "Aluguel", Valor = 1500, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Fixo,
        });
        db.SaveChanges();

        Assert.Empty(await ServiceFor(db, UserA).ListAsync());
    }
}
