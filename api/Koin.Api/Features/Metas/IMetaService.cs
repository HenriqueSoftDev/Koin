namespace Koin.Api.Features.Metas;

public interface IMetaService
{
    Task<IReadOnlyList<MetaResponse>> ListAsync(CancellationToken ct = default);
    Task<MetaResponse> GetAsync(Guid id, CancellationToken ct = default);
    Task<MetaResponse> CreateAsync(CreateMetaRequest request, CancellationToken ct = default);
    Task<MetaResponse> UpdateAsync(Guid id, UpdateMetaRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<MetaResponse> AddAporteAsync(Guid metaId, CreateAporteRequest request, CancellationToken ct = default);
    Task<MetaResponse> UpdateAporteAsync(Guid metaId, Guid aporteId, CreateAporteRequest request, CancellationToken ct = default);
    Task<MetaResponse> DeleteAporteAsync(Guid metaId, Guid aporteId, CancellationToken ct = default);
}
