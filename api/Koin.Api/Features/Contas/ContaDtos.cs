using System.ComponentModel.DataAnnotations;
using Koin.Api.Domain.Enums;

namespace Koin.Api.Features.Contas;

public record ContaResponse(Guid Id, string Nome, TipoConta Tipo, string Cor, decimal Saldo);

public record CreateContaRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MaxLength(60)]
    string Nome,
    [EnumDataType(typeof(TipoConta))]
    TipoConta Tipo,
    [Required]
    [MaxLength(32)]
    string Cor,
    decimal SaldoInicial);

public record UpdateContaRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MaxLength(60)]
    string Nome,
    [EnumDataType(typeof(TipoConta))]
    TipoConta Tipo,
    [Required]
    [MaxLength(32)]
    string Cor,
    decimal Saldo);

public record TransferenciaRequest(
    [Required]
    Guid OrigemId,
    [Required]
    Guid DestinoId,
    [Range(typeof(decimal), "0.01", "100000000", ErrorMessage = "O valor deve ser maior que zero.")]
    decimal Valor);
