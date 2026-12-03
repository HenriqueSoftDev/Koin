using System.ComponentModel.DataAnnotations;
using Koin.Api.Features.Lancamentos;

namespace Koin.Api.Features.Cartoes;

public record CartaoResponse(
    Guid Id,
    string Nome,
    string Cor,
    decimal Limite,
    int DiaFechamento,
    int DiaVencimento,
    decimal FaturaAberta,
    decimal LimiteUsado);

public record CreateCartaoRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MaxLength(60)]
    string Nome,
    [Required]
    [MaxLength(32)]
    string Cor,
    [Range(typeof(decimal), "0.01", "10000000", ErrorMessage = "O limite deve ser maior que zero.")]
    decimal Limite,
    [Range(1, 28)]
    int DiaFechamento,
    [Range(1, 28)]
    int DiaVencimento);

public record UpdateCartaoRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MaxLength(60)]
    string Nome,
    [Required]
    [MaxLength(32)]
    string Cor,
    [Range(typeof(decimal), "0.01", "10000000", ErrorMessage = "O limite deve ser maior que zero.")]
    decimal Limite,
    [Range(1, 28)]
    int DiaFechamento,
    [Range(1, 28)]
    int DiaVencimento);

public record FaturaItem(
    Guid Id,
    DateOnly Data,
    string Descricao,
    decimal Valor,
    int? ParcelaAtual,
    int? ParcelaTotal,
    bool Recorrente,
    CategoriaResumo? Categoria);

public record FaturaResponse(int Ano, int Mes, decimal Total, IReadOnlyList<FaturaItem> Itens);

/// <summary>
/// Resumo de uma compra parcelada (agrupada por <c>CompraId</c>). Usado para
/// detectar e recompor parcelas que foram excluídas por engano.
/// </summary>
public record CompraResponse(
    Guid CompraId,
    string Descricao,
    DateOnly PrimeiraData,
    decimal ValorParcela,
    decimal ValorTotal,
    int ParcelaTotal,
    int ParcelasPresentes,
    IReadOnlyList<int> Faltantes,
    bool Completa,
    CategoriaResumo? Categoria);

public record RecomporCompraResponse(int Restauradas, IReadOnlyList<int> Numeros);
