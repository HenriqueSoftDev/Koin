using Koin.Api.Domain.Enums;

namespace Koin.Api.Domain.Entities;

/// <summary>
/// Conta (corrente ou corretora). O saldo é um controle MANUAL, independente dos
/// lançamentos — ajustado só aqui (edição direta, transferências e aportes).
/// </summary>
public class Conta : BaseEntity
{
    public string Nome { get; set; } = string.Empty;
    public TipoConta Tipo { get; set; }
    public string Cor { get; set; } = string.Empty;
    public decimal Saldo { get; set; }
}
