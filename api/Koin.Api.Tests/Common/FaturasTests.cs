using Koin.Api.Common;

namespace Koin.Api.Tests.Common;

public class FaturasTests
{
    [Fact]
    public void PrimeiraCompetencia_compra_ate_o_fechamento_fica_no_mes_da_compra()
    {
        var comp = Faturas.PrimeiraCompetencia(new DateOnly(2026, 8, 6), diaFechamento: 28);
        Assert.Equal(new DateOnly(2026, 8, 1), comp);
    }

    [Fact]
    public void PrimeiraCompetencia_compra_depois_do_fechamento_vai_para_o_proximo_mes()
    {
        var comp = Faturas.PrimeiraCompetencia(new DateOnly(2026, 8, 29), diaFechamento: 28);
        Assert.Equal(new DateOnly(2026, 9, 1), comp);
    }

    [Fact]
    public void DataParcela_avanca_meses_consecutivos()
    {
        var compra = new DateOnly(2026, 8, 6);
        Assert.Equal(8, Faturas.DataParcela(compra, 28, 0).Month); // ago/2026
        var terceira = Faturas.DataParcela(compra, 28, 2);
        Assert.Equal(new DateOnly(2026, 10, 6), terceira); // ago + 2 = out/2026
    }

    [Fact]
    public void Parcelar_divide_e_o_resto_vai_na_primeira()
    {
        var v = Faturas.Parcelar(100m, 3);
        Assert.Equal(3, v.Length);
        Assert.Equal(100m, v.Sum());
        Assert.Equal(33.34m, v[0]); // 33.33 + 0.01 de ajuste
        Assert.Equal(33.33m, v[1]);
    }
}
