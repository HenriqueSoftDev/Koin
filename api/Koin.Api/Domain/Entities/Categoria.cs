using Koin.Api.Domain.Enums;

namespace Koin.Api.Domain.Entities;

/// <summary>Categoria de classificação de lançamentos (ex.: Mercado, Salário).</summary>
public class Categoria : BaseEntity
{
    public string Nome { get; set; } = string.Empty;

    /// <summary>Cor de exibição (token/hex, ex.: "#3aa0e3").</summary>
    public string Cor { get; set; } = string.Empty;

    /// <summary>Chave do ícone exibido no front (ex.: "cart", "home").</summary>
    public string Icon { get; set; } = string.Empty;

    public string? Descricao { get; set; }

    public TipoCategoria Tipo { get; set; }
}
