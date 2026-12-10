namespace Koin.Api.Features.Assinaturas;

public interface IAssinaturaService
{
    Task<IReadOnlyList<AssinaturaResponse>> ListAsync(CancellationToken ct = default);

    /// <summary>Reajusta o valor das cobranças a partir de uma competência.</summary>
    Task ReajustarAsync(Guid recorrenciaId, ReajustarAssinaturaRequest request, CancellationToken ct = default);

    /// <summary>Corrige descrição, cartão e categoria em toda a série (passado e futuro).</summary>
    Task EditarAsync(Guid recorrenciaId, EditarAssinaturaRequest request, CancellationToken ct = default);

    /// <summary>Gera mais 12 meses após a última cobrança (abordagem em blocos de 12).</summary>
    Task RenovarAsync(Guid recorrenciaId, CancellationToken ct = default);

    /// <summary>Encerra: remove as cobranças a partir de uma competência, mantendo o histórico.</summary>
    Task EncerrarAsync(Guid recorrenciaId, DateOnly aPartirDe, CancellationToken ct = default);
}
