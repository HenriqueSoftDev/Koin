namespace Koin.Api.Features.Contas;

public interface IContaService
{
    Task<IReadOnlyList<ContaResponse>> ListAsync(CancellationToken ct = default);
    Task<ContaResponse> GetAsync(Guid id, CancellationToken ct = default);
    Task<ContaResponse> CreateAsync(CreateContaRequest request, CancellationToken ct = default);
    Task<ContaResponse> UpdateAsync(Guid id, UpdateContaRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task TransferirAsync(TransferenciaRequest request, CancellationToken ct = default);
}
