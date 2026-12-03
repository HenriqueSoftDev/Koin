using System.ComponentModel.DataAnnotations;
using Koin.Api.Features.Lancamentos;

namespace Koin.Api.Features.Assinaturas;

/// <summary>
/// Uma assinatura = série recorrente no cartão (agrupada por RecorrenciaId).
/// <c>Expirada</c> indica que não há mais cobranças futuras (precisa renovar).
/// </summary>
public record AssinaturaResponse(
    Guid RecorrenciaId,
    string Descricao,
    decimal ValorMensal,
    Guid CartaoId,
    string CartaoNome,
    string CartaoCor,
    CategoriaResumo? Categoria,
    DateOnly PrimeiraCompetencia,
    DateOnly UltimaCompetencia,
    DateOnly? ProximaCobranca,
    int OcorrenciasRestantes,
    bool Expirada);

/// <summary>
/// Reajuste de preço: aplica o novo valor a partir de uma competência. Campos
/// <c>required</c> para que a desserialização rejeite um corpo incompleto
/// (evita, por ex., um <c>APartirDe</c> ausente virar 01/0001 e afetar tudo).
/// </summary>
public record ReajustarAssinaturaRequest
{
    [Range(typeof(decimal), "0.01", "1000000000", ErrorMessage = "O valor deve ser maior que zero.")]
    public required decimal Valor { get; init; }

    public required DateOnly APartirDe { get; init; }
}
