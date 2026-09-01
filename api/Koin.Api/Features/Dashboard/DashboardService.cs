using Koin.Api.Common;
using Koin.Api.Data;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Lancamentos;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Dashboard;

/// <summary>
/// Monta o resumo do mês a partir dos lançamentos do usuário. As agregações são
/// calculadas no servidor (aqui), a partir de uma única leitura do mês.
/// </summary>
public class DashboardService : IDashboardService
{
    private const string SemCategoriaCor = "var(--c-slate)";
    private const string SemCategoriaIcon = "tag";

    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public DashboardService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<DashboardResponse> GetAsync(int ano, int mes, CancellationToken ct = default)
    {
        // Uma leitura do mês; projeção null-safe para a categoria (LEFT JOIN).
        var itens = await _db.Lancamentos
            .AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.Data.Year == ano && l.Data.Month == mes)
            .Select(l => new Item(
                l.Id,
                l.Descricao,
                l.Valor,
                l.Tipo,
                l.Classe,
                l.FormaPagamento,
                l.Pago,
                l.CategoriaId,
                l.Categoria == null ? null : l.Categoria.Nome,
                l.Categoria == null ? null : l.Categoria.Cor,
                l.Categoria == null ? null : l.Categoria.Icon))
            .ToListAsync(ct);

        var saidas = itens.Where(i => i.Tipo == TipoLancamento.Saida).ToList();

        var receitas = itens.Where(i => i.Tipo == TipoLancamento.Entrada).Sum(i => i.Valor);
        var gastos = saidas.Sum(i => i.Valor);
        var totalCartao = saidas.Where(i => i.Classe == ClasseSaida.Cartao).Sum(i => i.Valor);

        var porCategoria = saidas
            .GroupBy(i => i.CategoriaId)
            .Select(g =>
            {
                var first = g.First();
                return new GastoPorCategoria(
                    g.Key,
                    first.CatNome ?? "Sem categoria",
                    first.CatCor ?? SemCategoriaCor,
                    first.CatIcon ?? SemCategoriaIcon,
                    g.Sum(i => i.Valor));
            })
            .OrderByDescending(x => x.Total)
            .ToList();

        var porForma = saidas
            .Where(i => i.FormaPagamento != null)
            .GroupBy(i => i.FormaPagamento!.Value)
            .Select(g => new GastoPorForma(g.Key, g.Sum(i => i.Valor)))
            .OrderByDescending(x => x.Total)
            .ToList();

        var fixos = saidas
            .Where(i => i.Classe == ClasseSaida.Fixo)
            .Select(i => new FixoResumo(
                i.Id,
                i.Descricao,
                i.Valor,
                i.Pago,
                i.CategoriaId == null ? null : new CategoriaResumo(i.CategoriaId.Value, i.CatNome ?? "", i.CatCor ?? "", i.CatIcon ?? "")))
            .ToList();

        return new DashboardResponse(ano, mes, receitas, gastos, receitas - gastos, totalCartao, porCategoria, porForma, fixos);
    }

    private record Item(
        Guid Id,
        string Descricao,
        decimal Valor,
        TipoLancamento Tipo,
        ClasseSaida? Classe,
        FormaPagamento? FormaPagamento,
        bool Pago,
        Guid? CategoriaId,
        string? CatNome,
        string? CatCor,
        string? CatIcon);
}
