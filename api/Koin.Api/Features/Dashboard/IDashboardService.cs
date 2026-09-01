namespace Koin.Api.Features.Dashboard;

public interface IDashboardService
{
    Task<DashboardResponse> GetAsync(int ano, int mes, CancellationToken ct = default);
}
