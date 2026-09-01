using System.ComponentModel.DataAnnotations;
using Koin.Api.Domain.Enums;

namespace Koin.Api.Features.Lancamentos;

/// <summary>Resumo da categoria embutido na resposta do lançamento.</summary>
public record CategoriaResumo(Guid Id, string Nome, string Cor, string Icon);

public record LancamentoResponse(
    Guid Id,
    DateOnly Data,
    string Descricao,
    decimal Valor,
    TipoLancamento Tipo,
    ClasseSaida? Classe,
    FormaPagamento? FormaPagamento,
    bool Pago,
    bool Recorrente,
    CategoriaResumo? Categoria,
    int? ParcelaAtual,
    int? ParcelaTotal);

public record CreateLancamentoRequest(
    DateOnly Data,
    [Required(ErrorMessage = "A descrição é obrigatória.")]
    [MaxLength(120)]
    string Descricao,
    [Range(typeof(decimal), "0.01", "1000000000", ErrorMessage = "O valor deve ser maior que zero.")]
    decimal Valor,
    [EnumDataType(typeof(TipoLancamento))]
    TipoLancamento Tipo,
    ClasseSaida? Classe,
    FormaPagamento? FormaPagamento,
    bool Pago,
    Guid? CategoriaId,
    bool Recorrente,
    Guid? CartaoId,
    [Range(1, 24)]
    int? Parcelas);

public record UpdateLancamentoRequest(
    DateOnly Data,
    [Required(ErrorMessage = "A descrição é obrigatória.")]
    [MaxLength(120)]
    string Descricao,
    [Range(typeof(decimal), "0.01", "1000000000", ErrorMessage = "O valor deve ser maior que zero.")]
    decimal Valor,
    ClasseSaida? Classe,
    FormaPagamento? FormaPagamento,
    Guid? CategoriaId);

public record SetPagoRequest(bool Pago);
