using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Dashboard;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Dashboard;

public class DashboardServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    [Fact]
    public async Task GetAsync_deve_agregar_o_mes_do_usuario()
    {
        using var db = TestDb.Create();
        var cat = new Categoria { UserId = UserA, Nome = "Mercado", Cor = "var(--c-green)", Icon = "cart", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(cat);

        db.Lancamentos.AddRange(
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 8, 5), Descricao = "Salário", Valor = 5000, Tipo = TipoLancamento.Entrada, Pago = true },
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 8, 6), Descricao = "Mercado", Valor = 100, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Variavel, FormaPagamento = FormaPagamento.Pix, CategoriaId = cat.Id },
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 8, 10), Descricao = "Aluguel", Valor = 1000, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Fixo, FormaPagamento = FormaPagamento.Debito, Pago = false },
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 8, 12), Descricao = "Compra cartão", Valor = 200, Tipo = TipoLancamento.Saida, Classe = ClasseSaida.Cartao, FormaPagamento = FormaPagamento.Cartao },
            // fora do escopo: outro mês e outro usuário
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 7, 6), Descricao = "Julho", Valor = 999, Tipo = TipoLancamento.Saida },
            new Lancamento { UserId = UserB, Data = new DateOnly(2026, 8, 6), Descricao = "Outro", Valor = 999, Tipo = TipoLancamento.Saida });
        await db.SaveChangesAsync();

        var service = new DashboardService(db, new StubCurrentUser(UserA));
        var r = await service.GetAsync(2026, 8);

        Assert.Equal(5000, r.Receitas);
        Assert.Equal(1300, r.Gastos); // 100 + 1000 + 200
        Assert.Equal(3700, r.Saldo);
        Assert.Equal(200, r.TotalCartao);

        // por categoria: Mercado (100) + Sem categoria (1000 + 200)
        Assert.Equal(2, r.PorCategoria.Count);
        Assert.Equal(1200, r.PorCategoria[0].Total); // ordenado desc -> "Sem categoria"
        Assert.Contains(r.PorCategoria, c => c.Nome == "Mercado" && c.Total == 100);

        // por forma: Débito 1000, Cartão 200, Pix 100
        Assert.Equal(1000, r.PorForma[0].Total);

        // fixos: só o aluguel, pendente
        var fixo = Assert.Single(r.Fixos);
        Assert.Equal("Aluguel", fixo.Descricao);
        Assert.False(fixo.Pago);
    }
}
