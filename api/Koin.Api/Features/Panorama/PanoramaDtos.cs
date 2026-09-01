namespace Koin.Api.Features.Panorama;

public record MesResumo(int Mes, decimal Entradas, decimal Gastos, decimal Saldo, decimal Acumulado);

public record PanoramaResponse(
    int Ano,
    decimal TotalEntradas,
    decimal TotalGastos,
    decimal TotalSaldo,
    IReadOnlyList<MesResumo> Meses);
