using System.ComponentModel.DataAnnotations;

namespace Koin.Api.Features.Metas;

public record AporteResponse(Guid Id, DateOnly Data, decimal Valor);

public record MetaResponse(
    Guid Id,
    string Objetivo,
    string Cor,
    string Icon,
    decimal ValorTotal,
    DateOnly DataLimite,
    decimal Aportado,
    IReadOnlyList<AporteResponse> Aportes);

public record CreateMetaRequest(
    [Required(ErrorMessage = "O objetivo é obrigatório.")]
    [MaxLength(80)]
    string Objetivo,
    [Required]
    [MaxLength(32)]
    string Cor,
    [Required]
    [MaxLength(40)]
    string Icon,
    [Range(typeof(decimal), "0.01", "1000000000", ErrorMessage = "O valor deve ser maior que zero.")]
    decimal ValorTotal,
    DateOnly DataLimite);

public record UpdateMetaRequest(
    [Required(ErrorMessage = "O objetivo é obrigatório.")]
    [MaxLength(80)]
    string Objetivo,
    [Required]
    [MaxLength(32)]
    string Cor,
    [Required]
    [MaxLength(40)]
    string Icon,
    [Range(typeof(decimal), "0.01", "1000000000", ErrorMessage = "O valor deve ser maior que zero.")]
    decimal ValorTotal,
    DateOnly DataLimite);

public record CreateAporteRequest(
    [Range(typeof(decimal), "0.01", "1000000000", ErrorMessage = "O valor deve ser maior que zero.")]
    decimal Valor,
    DateOnly Data);
