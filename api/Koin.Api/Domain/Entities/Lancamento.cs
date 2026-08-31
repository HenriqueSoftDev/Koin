using Koin.Api.Domain.Enums;

namespace Koin.Api.Domain.Entities;

/// <summary>
/// Um lançamento financeiro: entrada (receita) ou saída (despesa). Saídas têm
/// classe (fixo/variável/cartão) e forma de pagamento. Não impacta o Patrimônio.
/// </summary>
public class Lancamento : BaseEntity
{
    public DateOnly Data { get; set; }

    public string Descricao { get; set; } = string.Empty;

    public decimal Valor { get; set; }

    public TipoLancamento Tipo { get; set; }

    /// <summary>Só para saídas.</summary>
    public ClasseSaida? Classe { get; set; }

    public FormaPagamento? FormaPagamento { get; set; }

    /// <summary>Status pago/pendente — usado principalmente por despesas fixas.</summary>
    public bool Pago { get; set; }

    public Guid? CategoriaId { get; set; }
    public Categoria? Categoria { get; set; }

    // --- Recorrência (geração dos futuros vem na 6.2b) ---
    public bool Recorrente { get; set; }

    /// <summary>Agrupa os lançamentos gerados por uma mesma recorrência.</summary>
    public Guid? RecorrenciaId { get; set; }

    // --- Cartão/parcelas (usados na 6.3) ---
    public Guid? CartaoId { get; set; }
    public Guid? CompraId { get; set; }
    public int? ParcelaAtual { get; set; }
    public int? ParcelaTotal { get; set; }
}
