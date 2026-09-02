namespace Koin.Api.Features.Cartoes;

public interface ICartaoService
{
    Task<IReadOnlyList<CartaoResponse>> ListAsync(CancellationToken ct = default);
    Task<CartaoResponse> GetAsync(Guid id, CancellationToken ct = default);
    Task<CartaoResponse> CreateAsync(CreateCartaoRequest request, CancellationToken ct = default);
    Task<CartaoResponse> UpdateAsync(Guid id, UpdateCartaoRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<FaturaResponse> GetFaturaAsync(Guid cartaoId, int ano, int mes, CancellationToken ct = default);
    Task<IReadOnlyList<CompraResponse>> ListComprasAsync(Guid cartaoId, CancellationToken ct = default);
    Task<RecomporCompraResponse> RecomporCompraAsync(Guid cartaoId, Guid compraId, CancellationToken ct = default);
}
