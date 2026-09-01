using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Categorias;

/// <summary>
/// Regras de negócio de Categorias. TODA consulta é filtrada por
/// <c>_currentUser.Id</c> — é isso que impede um usuário de ler/alterar dados de
/// outro (proteção contra IDOR). O UserId nunca vem do request.
/// </summary>
public class CategoriaService : ICategoriaService
{
    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public CategoriaService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<CategoriaResponse>> ListAsync(CancellationToken ct = default)
    {
        return await _db.Categorias
            .AsNoTracking()
            .Where(c => c.UserId == _currentUser.Id)
            .OrderBy(c => c.Tipo).ThenBy(c => c.Nome)
            .Select(c => ToResponse(c))
            .ToListAsync(ct);
    }

    public async Task<CategoriaResponse> GetAsync(Guid id, CancellationToken ct = default)
    {
        var categoria = await FindOwnedAsync(id, ct);
        return ToResponse(categoria);
    }

    public async Task<CategoriaResponse> CreateAsync(CreateCategoriaRequest request, CancellationToken ct = default)
    {
        var categoria = new Categoria
        {
            UserId = _currentUser.Id,
            Nome = request.Nome.Trim(),
            Cor = request.Cor.Trim(),
            Icon = request.Icon.Trim(),
            Descricao = request.Descricao?.Trim(),
            Tipo = request.Tipo,
        };

        _db.Categorias.Add(categoria);
        await _db.SaveChangesAsync(ct);
        return ToResponse(categoria);
    }

    public async Task<CategoriaResponse> UpdateAsync(Guid id, UpdateCategoriaRequest request, CancellationToken ct = default)
    {
        var categoria = await FindOwnedAsync(id, ct);

        categoria.Nome = request.Nome.Trim();
        categoria.Cor = request.Cor.Trim();
        categoria.Icon = request.Icon.Trim();
        categoria.Descricao = request.Descricao?.Trim();

        await _db.SaveChangesAsync(ct);
        return ToResponse(categoria);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var categoria = await FindOwnedAsync(id, ct);
        _db.Categorias.Remove(categoria);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<CategoriaResponse>> SeedDefaultsAsync(CancellationToken ct = default)
    {
        var jaTem = await _db.Categorias.AnyAsync(c => c.UserId == _currentUser.Id, ct);
        if (jaTem)
            return await ListAsync(ct); // idempotente: não duplica

        var padrao = Defaults.Select(d => new Categoria
        {
            UserId = _currentUser.Id,
            Nome = d.Nome,
            Cor = d.Cor,
            Icon = d.Icon,
            Tipo = d.Tipo,
        });

        _db.Categorias.AddRange(padrao);
        await _db.SaveChangesAsync(ct);
        return await ListAsync(ct);
    }

    private static readonly (string Nome, string Cor, string Icon, TipoCategoria Tipo)[] Defaults =
    [
        ("Alimentação", "var(--c-pink)", "utensils", TipoCategoria.Despesa),
        ("Mercado", "var(--c-green)", "cart", TipoCategoria.Despesa),
        ("Assinaturas", "var(--c-purple)", "repeat", TipoCategoria.Despesa),
        ("Casa", "var(--c-blue)", "home", TipoCategoria.Despesa),
        ("Uber / transporte", "var(--c-indigo)", "car", TipoCategoria.Despesa),
        ("Lazer", "var(--c-cyan)", "ticket", TipoCategoria.Despesa),
        ("Saúde", "var(--c-teal)", "heart", TipoCategoria.Despesa),
        ("Beleza", "var(--c-red)", "sparkles", TipoCategoria.Despesa),
        ("Desenvolvimento", "var(--c-amber)", "book", TipoCategoria.Despesa),
        ("Salário", "var(--c-green)", "wallet", TipoCategoria.Receita),
        ("Adiantamento", "var(--c-amber)", "wallet", TipoCategoria.Receita),
    ];

    private async Task<Categoria> FindOwnedAsync(Guid id, CancellationToken ct)
    {
        return await _db.Categorias.FirstOrDefaultAsync(c => c.Id == id && c.UserId == _currentUser.Id, ct)
               ?? throw new NotFoundException("Categoria", id);
    }

    private static CategoriaResponse ToResponse(Categoria c) =>
        new(c.Id, c.Nome, c.Cor, c.Icon, c.Descricao, c.Tipo);
}
