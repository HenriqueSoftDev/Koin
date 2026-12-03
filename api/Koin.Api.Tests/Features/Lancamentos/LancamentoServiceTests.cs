using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Lancamentos;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Lancamentos;

public class LancamentoServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    private static LancamentoService ServiceFor(KoinDbContext db, string userId) =>
        new(db, new StubCurrentUser(userId));

    private static Categoria SeedCategoria(KoinDbContext db, string userId)
    {
        var cat = new Categoria { UserId = userId, Nome = "Mercado", Cor = "#2fb46e", Icon = "cart", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(cat);
        db.SaveChanges();
        return cat;
    }

    private static CreateLancamentoRequest SaidaVariavel(Guid? categoriaId = null) =>
        new(new DateOnly(2026, 8, 10), "Compras", 120.50m, TipoLancamento.Saida,
            ClasseSaida.Variavel, FormaPagamento.Pix, Pago: false, categoriaId, Recorrente: false, CartaoId: null, Parcelas: null);

    [Fact]
    public async Task CreateAsync_deve_persistir_com_userId_do_usuario_atual()
    {
        using var db = TestDb.Create();
        var criado = await ServiceFor(db, UserA).CreateAsync(SaidaVariavel());

        Assert.NotEqual(Guid.Empty, criado.Id);
        Assert.Equal(120.50m, criado.Valor);
        Assert.Equal(UserA, Assert.Single(db.Lancamentos).UserId);
    }

    [Fact]
    public async Task CreateAsync_entrada_deve_zerar_classe_e_forma_e_marcar_paga()
    {
        using var db = TestDb.Create();
        var req = new CreateLancamentoRequest(new DateOnly(2026, 8, 5), "Salário", 5000m,
            TipoLancamento.Entrada, ClasseSaida.Fixo, FormaPagamento.Debito, Pago: false, null, Recorrente: true, CartaoId: null, Parcelas: null);

        var criado = await ServiceFor(db, UserA).CreateAsync(req);

        Assert.Null(criado.Classe);
        Assert.Null(criado.FormaPagamento);
        Assert.True(criado.Pago); // entradas não têm status pendente
    }

    [Fact]
    public async Task CreateAsync_com_categoria_do_usuario_deve_vincular_e_retornar_resumo()
    {
        using var db = TestDb.Create();
        var cat = SeedCategoria(db, UserA);

        var criado = await ServiceFor(db, UserA).CreateAsync(SaidaVariavel(cat.Id));

        Assert.NotNull(criado.Categoria);
        Assert.Equal("Mercado", criado.Categoria!.Nome);
        Assert.Equal("cart", criado.Categoria.Icon);
    }

    [Fact]
    public async Task CreateAsync_com_categoria_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var catDeB = SeedCategoria(db, UserB);

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserA).CreateAsync(SaidaVariavel(catDeB.Id)));
    }

    [Fact]
    public async Task ListByMonthAsync_deve_filtrar_por_mes_e_por_usuario()
    {
        using var db = TestDb.Create();
        db.Lancamentos.AddRange(
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 8, 3), Descricao = "Ago", Valor = 10, Tipo = TipoLancamento.Saida },
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 7, 3), Descricao = "Jul", Valor = 10, Tipo = TipoLancamento.Saida },
            new Lancamento { UserId = UserB, Data = new DateOnly(2026, 8, 3), Descricao = "OutroUser", Valor = 10, Tipo = TipoLancamento.Saida });
        await db.SaveChangesAsync();

        var lista = await ServiceFor(db, UserA).ListByMonthAsync(2026, 8);

        Assert.Single(lista);
        Assert.Equal("Ago", lista[0].Descricao);
    }

    [Fact]
    public async Task SetPagoAsync_deve_alternar_o_status()
    {
        using var db = TestDb.Create();
        var l = new Lancamento { UserId = UserA, Data = new DateOnly(2026, 8, 10), Descricao = "Aluguel", Valor = 1000, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Fixo, Pago = false };
        db.Lancamentos.Add(l);
        await db.SaveChangesAsync();

        var atualizado = await ServiceFor(db, UserA).SetPagoAsync(l.Id, true);

        Assert.True(atualizado.Pago);
    }

    [Fact]
    public async Task DeleteAsync_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var lDeB = new Lancamento { UserId = UserB, Data = new DateOnly(2026, 8, 10), Descricao = "Secreto", Valor = 50, Tipo = TipoLancamento.Saida };
        db.Lancamentos.Add(lDeB);
        await db.SaveChangesAsync();

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).DeleteAsync(lDeB.Id));
        Assert.Single(db.Lancamentos); // não removido
    }

    [Fact]
    public async Task CreateAsync_recorrente_deve_materializar_12_meses_com_a_mesma_recorrenciaId()
    {
        using var db = TestDb.Create();
        var req = new CreateLancamentoRequest(new DateOnly(2026, 8, 5), "Salário", 5000m,
            TipoLancamento.Entrada, null, null, Pago: false, null, Recorrente: true, CartaoId: null, Parcelas: null);

        var criado = await ServiceFor(db, UserA).CreateAsync(req);

        var serie = db.Lancamentos.Where(l => l.UserId == UserA).ToList();
        Assert.Equal(12, serie.Count);
        Assert.All(serie, l => Assert.NotNull(l.RecorrenciaId));
        Assert.Single(serie.Select(l => l.RecorrenciaId).Distinct()); // uma única série
        Assert.Contains(serie, l => l.Data == new DateOnly(2026, 8, 5)); // mês inicial
        Assert.Contains(serie, l => l.Data == new DateOnly(2027, 7, 5)); // 12º mês
        Assert.Equal(new DateOnly(2026, 8, 5), criado.Data); // retorna o do mês pedido
    }

    [Fact]
    public async Task CreateAsync_compra_no_cartao_deve_materializar_parcelas_nas_faturas()
    {
        using var db = TestDb.Create();
        var cartao = new Cartao { UserId = UserA, Nome = "Nubank", Cor = "#7c5ce0", Limite = 4000, DiaFechamento = 28, DiaVencimento = 5 };
        db.Cartoes.Add(cartao);
        await db.SaveChangesAsync();

        var req = new CreateLancamentoRequest(new DateOnly(2026, 8, 6), "Notebook", 600m, TipoLancamento.Saida,
            ClasseSaida.Cartao, null, Pago: false, null, Recorrente: false, CartaoId: cartao.Id, Parcelas: 3);

        await ServiceFor(db, UserA).CreateAsync(req);

        var parcelas = db.Lancamentos.Where(l => l.CartaoId == cartao.Id).OrderBy(l => l.Data).ToList();
        Assert.Equal(3, parcelas.Count);
        Assert.Single(parcelas.Select(p => p.CompraId).Distinct()); // mesma compra
        Assert.Equal(600m, parcelas.Sum(p => p.Valor)); // soma bate com o total
        Assert.Equal(8, parcelas[0].Data.Month); // compra em 06 <= fechamento 28 -> ago
        Assert.Equal(10, parcelas[2].Data.Month); // 3ª parcela -> out
        Assert.All(parcelas, p =>
        {
            Assert.Equal(ClasseSaida.Cartao, p.Classe);
            Assert.Equal(FormaPagamento.Cartao, p.FormaPagamento);
            Assert.Equal(3, p.ParcelaTotal);
        });
    }

    [Fact]
    public async Task CreateAsync_assinatura_no_cartao_deve_materializar_12_meses_com_valor_cheio()
    {
        using var db = TestDb.Create();
        var cartao = new Cartao { UserId = UserA, Nome = "Nubank", Cor = "#7c5ce0", Limite = 7100, DiaFechamento = 28, DiaVencimento = 5 };
        db.Cartoes.Add(cartao);
        await db.SaveChangesAsync();

        // Assinatura: classe cartão + recorrente, sem parcelas.
        var req = new CreateLancamentoRequest(new DateOnly(2026, 8, 15), "Netflix", 30m, TipoLancamento.Saida,
            ClasseSaida.Cartao, null, Pago: false, null, Recorrente: true, CartaoId: cartao.Id, Parcelas: null);

        await ServiceFor(db, UserA).CreateAsync(req);

        var serie = db.Lancamentos.Where(l => l.CartaoId == cartao.Id).OrderBy(l => l.Data).ToList();
        Assert.Equal(12, serie.Count);
        Assert.All(serie, l => Assert.Equal(30m, l.Valor));            // valor cheio todo mês (não divide)
        Assert.Equal(360m, serie.Sum(l => l.Valor));                  // 12 × 30
        Assert.Single(serie.Select(l => l.RecorrenciaId).Distinct()); // uma única recorrência
        Assert.All(serie, l => Assert.Null(l.ParcelaTotal));          // não é parcelamento
        Assert.All(serie, l => Assert.Equal(ClasseSaida.Cartao, l.Classe));
        Assert.Equal(new DateOnly(2026, 8, 15), serie[0].Data);        // 1ª competência (dia 15 <= fechamento 28 → ago)
        Assert.Equal(new DateOnly(2027, 7, 15), serie[11].Data);       // 12º mês
    }

    [Fact]
    public async Task CreateAsync_cartao_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var cartaoB = new Cartao { UserId = UserB, Nome = "Secreto", Cor = "#1", Limite = 1000, DiaFechamento = 10, DiaVencimento = 20 };
        db.Cartoes.Add(cartaoB);
        await db.SaveChangesAsync();

        var req = new CreateLancamentoRequest(new DateOnly(2026, 8, 6), "Hack", 100m, TipoLancamento.Saida,
            ClasseSaida.Cartao, null, Pago: false, null, Recorrente: false, CartaoId: cartaoB.Id, Parcelas: 1);

        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).CreateAsync(req));
    }

    // --- GetById / Update / Delete ---

    [Fact]
    public async Task GetByIdAsync_deve_retornar_o_lancamento_do_usuario()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var criado = await service.CreateAsync(SaidaVariavel());

        var achado = await service.GetByIdAsync(criado.Id);

        Assert.Equal(criado.Id, achado.Id);
        Assert.Equal("Compras", achado.Descricao);
    }

    [Fact]
    public async Task GetByIdAsync_inexistente_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).GetByIdAsync(Guid.NewGuid()));
    }

    [Fact]
    public async Task UpdateAsync_deve_alterar_valor_descricao_e_categoria()
    {
        using var db = TestDb.Create();
        var cat = SeedCategoria(db, UserA);
        var service = ServiceFor(db, UserA);
        var criado = await service.CreateAsync(SaidaVariavel());

        var atualizado = await service.UpdateAsync(criado.Id,
            new UpdateLancamentoRequest(new DateOnly(2026, 8, 15), "Mercado do mês", 200m,
                ClasseSaida.Variavel, FormaPagamento.Debito, cat.Id));

        Assert.Equal(200m, atualizado.Valor);
        Assert.Equal("Mercado do mês", atualizado.Descricao);
        Assert.Equal(cat.Id, atualizado.Categoria!.Id);
    }

    [Fact]
    public async Task DeleteAsync_deve_remover_o_lancamento()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var criado = await service.CreateAsync(SaidaVariavel());

        await service.DeleteAsync(criado.Id);

        Assert.Empty(db.Lancamentos);
    }

    [Fact]
    public async Task UpdateAsync_de_lancamento_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var criado = await ServiceFor(db, UserA).CreateAsync(SaidaVariavel());

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserB).UpdateAsync(criado.Id,
                new UpdateLancamentoRequest(new DateOnly(2026, 8, 15), "x", 1m, null, null, null)));
    }
}
