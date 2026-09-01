namespace Koin.Api.Features.Categorias;

public interface ICategoriaService
{
    Task<IReadOnlyList<CategoriaResponse>> ListAsync(CancellationToken ct = default);
    Task<CategoriaResponse> GetAsync(Guid id, CancellationToken ct = default);
    Task<CategoriaResponse> CreateAsync(CreateCategoriaRequest request, CancellationToken ct = default);
    Task<CategoriaResponse> UpdateAsync(Guid id, UpdateCategoriaRequest request, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);

    /// <summary>Cria um conjunto padrão de categorias — só se o usuário ainda não tiver nenhuma.</summary>
    Task<IReadOnlyList<CategoriaResponse>> SeedDefaultsAsync(CancellationToken ct = default);
}
