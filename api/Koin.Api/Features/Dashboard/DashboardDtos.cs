using Koin.Api.Domain.Enums;
using Koin.Api.Features.Lancamentos;

namespace Koin.Api.Features.Dashboard;

public record GastoPorCategoria(Guid? CategoriaId, string Nome, string Cor, string Icon, decimal Total);

public record GastoPorForma(FormaPagamento Forma, decimal Total);

public record FixoResumo(Guid Id, string Descricao, decimal Valor, bool Pago, CategoriaResumo? Categoria);

/// <summary>Resumo consolidado do mês (alimenta a tela Início).</summary>
public record DashboardResponse(
    int Ano,
    int Mes,
    decimal Receitas,
    decimal Gastos,
    decimal Saldo,
    decimal TotalCartao,
    IReadOnlyList<GastoPorCategoria> PorCategoria,
    IReadOnlyList<GastoPorForma> PorForma,
    IReadOnlyList<FixoResumo> Fixos);
