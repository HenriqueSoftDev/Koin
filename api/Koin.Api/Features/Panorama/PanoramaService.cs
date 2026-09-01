using Koin.Api.Common;
using Koin.Api.Data;
using Koin.Api.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Panorama;

/// <summary>
/// Consolidação anual: entradas, gastos e saldo mês a mês (12 meses), mais o
/// saldo acumulado ao longo do ano. Tudo derivado dos lançamentos do usuário.
/// </summary>
public class PanoramaService : IPanoramaService
{
    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public PanoramaService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<PanoramaResponse> GetAsync(int ano, CancellationToken ct = default)
    {
        var lancamentos = await _db.Lancamentos.AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.Data.Year == ano)
            .Select(l => new { l.Data.Month, l.Tipo, l.Valor })
            .ToListAsync(ct);

        var meses = new List<MesResumo>(12);
        decimal acumulado = 0;
        for (var m = 1; m <= 12; m++)
        {
            var doMes = lancamentos.Where(x => x.Month == m).ToList();
            var entradas = doMes.Where(x => x.Tipo == TipoLancamento.Entrada).Sum(x => x.Valor);
            var gastos = doMes.Where(x => x.Tipo == TipoLancamento.Saida).Sum(x => x.Valor);
            var saldo = entradas - gastos;
            acumulado += saldo;
            meses.Add(new MesResumo(m, entradas, gastos, saldo, acumulado));
        }

        return new PanoramaResponse(
            ano,
            meses.Sum(x => x.Entradas),
            meses.Sum(x => x.Gastos),
            meses.Sum(x => x.Saldo),
            meses);
    }
}
