namespace Koin.Api.Features.Lancamentos;

public interface ILancamentoService
{
    Task<IReadOnlyList<LancamentoResponse>> ListByMonthAsync(int ano, int mes, CancellationToken ct = default);
    Task<LancamentoResponse> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<LancamentoResponse> CreateAsync(CreateLancamentoRequest request, CancellationToken ct = default);
    Task<LancamentoResponse> UpdateAsync(Guid id, UpdateLancamentoRequest request, CancellationToken ct = default);
    Task<LancamentoResponse> SetPagoAsync(Guid id, bool pago, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}
