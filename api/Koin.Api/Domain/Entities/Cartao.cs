namespace Koin.Api.Domain.Entities;

/// <summary>
/// Cartão de crédito — sem dados sensíveis, só o necessário para calcular faturas:
/// nome, limite, dia de fechamento e dia de vencimento.
/// </summary>
public class Cartao : BaseEntity
{
    public string Nome { get; set; } = string.Empty;
    public string Cor { get; set; } = string.Empty;
    public decimal Limite { get; set; }
    public int DiaFechamento { get; set; }
    public int DiaVencimento { get; set; }
}
