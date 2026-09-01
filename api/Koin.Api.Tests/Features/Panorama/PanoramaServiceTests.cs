using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Panorama;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Panorama;

public class PanoramaServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    [Fact]
    public async Task GetAsync_deve_consolidar_por_mes_e_acumular_o_saldo()
    {
        using var db = TestDb.Create();
        db.Lancamentos.AddRange(
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 1, 10), Descricao = "Salário", Valor = 1000, Tipo = TipoLancamento.Entrada },
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 1, 15), Descricao = "Mercado", Valor = 400, Tipo = TipoLancamento.Saida },
            new Lancamento { UserId = UserA, Data = new DateOnly(2026, 2, 5), Descricao = "Salário", Valor = 1000, Tipo = TipoLancamento.Entrada },
            // fora do escopo: outro ano e outro usuário
            new Lancamento { UserId = UserA, Data = new DateOnly(2025, 1, 5), Descricao = "Ano passado", Valor = 999, Tipo = TipoLancamento.Entrada },
            new Lancamento { UserId = UserB, Data = new DateOnly(2026, 1, 5), Descricao = "Outro user", Valor = 999, Tipo = TipoLancamento.Entrada });
        await db.SaveChangesAsync();

        var r = await new PanoramaService(db, new StubCurrentUser(UserA)).GetAsync(2026);

        Assert.Equal(12, r.Meses.Count);
        Assert.Equal(2000, r.TotalEntradas); // 1000 jan + 1000 fev
        Assert.Equal(400, r.TotalGastos);
        Assert.Equal(1600, r.TotalSaldo);

        var jan = r.Meses[0];
        Assert.Equal(600, jan.Saldo); // 1000 - 400
        Assert.Equal(600, jan.Acumulado);

        var fev = r.Meses[1];
        Assert.Equal(1000, fev.Saldo);
        Assert.Equal(1600, fev.Acumulado); // 600 + 1000
    }
}
