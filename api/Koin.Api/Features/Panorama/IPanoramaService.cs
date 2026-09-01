namespace Koin.Api.Features.Panorama;

public interface IPanoramaService
{
    Task<PanoramaResponse> GetAsync(int ano, CancellationToken ct = default);
}
