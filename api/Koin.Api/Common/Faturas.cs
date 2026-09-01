namespace Koin.Api.Common;

/// <summary>
/// Regras de fatura de cartão de crédito. A "competência" é o mês da fatura em
/// que uma compra cai: se a compra ocorre até o dia de fechamento, entra na fatura
/// do próprio mês; se ocorre depois, entra na fatura do mês seguinte. As parcelas
/// seguem em competências (meses) consecutivas.
/// </summary>
public static class Faturas
{
    public static DateOnly PrimeiraCompetencia(DateOnly compra, int diaFechamento)
    {
        var competencia = new DateOnly(compra.Year, compra.Month, 1);
        if (compra.Day > diaFechamento)
            competencia = competencia.AddMonths(1);
        return competencia;
    }

    /// <summary>Data representativa da parcela i (0-based) dentro da sua competência.</summary>
    public static DateOnly DataParcela(DateOnly compra, int diaFechamento, int i)
    {
        var competencia = PrimeiraCompetencia(compra, diaFechamento).AddMonths(i);
        var dia = Math.Min(compra.Day, DateTime.DaysInMonth(competencia.Year, competencia.Month));
        return new DateOnly(competencia.Year, competencia.Month, dia);
    }

    /// <summary>Divide um total em n parcelas de 2 casas; o resto vai na 1ª parcela.</summary>
    public static decimal[] Parcelar(decimal total, int n)
    {
        var baseParcela = Math.Round(total / n, 2, MidpointRounding.AwayFromZero);
        var valores = new decimal[n];
        for (var i = 0; i < n; i++)
            valores[i] = baseParcela;
        valores[0] += total - baseParcela * n; // ajuste de centavos
        return valores;
    }
}
