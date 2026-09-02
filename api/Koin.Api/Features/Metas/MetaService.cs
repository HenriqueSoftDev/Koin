using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Metas;

public class MetaService : IMetaService
{
    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public MetaService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<MetaResponse>> ListAsync(CancellationToken ct = default)
    {
        var metas = await _db.Metas.AsNoTracking()
            .Where(m => m.UserId == _currentUser.Id)
            .Include(m => m.Aportes)
            .OrderBy(m => m.DataLimite)
            .ToListAsync(ct);
        return metas.Select(ToResponse).ToList();
    }

    public Task<MetaResponse> GetAsync(Guid id, CancellationToken ct = default) =>
        ReadResponseAsync(id, ct);

    public async Task<MetaResponse> CreateAsync(CreateMetaRequest request, CancellationToken ct = default)
    {
        var meta = new Meta
        {
            UserId = _currentUser.Id,
            Objetivo = request.Objetivo.Trim(),
            Cor = request.Cor.Trim(),
            Icon = request.Icon.Trim(),
            ValorTotal = request.ValorTotal,
            DataLimite = request.DataLimite,
        };
        _db.Metas.Add(meta);
        await _db.SaveChangesAsync(ct);
        return ToResponse(meta);
    }

    public async Task<MetaResponse> UpdateAsync(Guid id, UpdateMetaRequest request, CancellationToken ct = default)
    {
        var meta = await FindOwnedAsync(id, ct);
        meta.Objetivo = request.Objetivo.Trim();
        meta.Cor = request.Cor.Trim();
        meta.Icon = request.Icon.Trim();
        meta.ValorTotal = request.ValorTotal;
        meta.DataLimite = request.DataLimite;
        await _db.SaveChangesAsync(ct);
        return ToResponse(meta);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var meta = await FindOwnedAsync(id, ct);
        _db.Metas.Remove(meta);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<MetaResponse> AddAporteAsync(Guid metaId, CreateAporteRequest request, CancellationToken ct = default)
    {
        var existe = await _db.Metas.AnyAsync(m => m.Id == metaId && m.UserId == _currentUser.Id, ct);
        if (!existe)
            throw new NotFoundException("Meta", metaId);

        _db.Aportes.Add(new Aporte
        {
            UserId = _currentUser.Id,
            MetaId = metaId,
            Valor = request.Valor,
            Data = request.Data,
        });
        await _db.SaveChangesAsync(ct);
        return await ReadResponseAsync(metaId, ct);
    }

    public async Task<MetaResponse> UpdateAporteAsync(Guid metaId, Guid aporteId, CreateAporteRequest request, CancellationToken ct = default)
    {
        var aporte = await FindAporteOwnedAsync(metaId, aporteId, ct);
        aporte.Valor = request.Valor;
        aporte.Data = request.Data;
        await _db.SaveChangesAsync(ct);
        return await ReadResponseAsync(metaId, ct);
    }

    public async Task<MetaResponse> DeleteAporteAsync(Guid metaId, Guid aporteId, CancellationToken ct = default)
    {
        var aporte = await FindAporteOwnedAsync(metaId, aporteId, ct);
        _db.Aportes.Remove(aporte);
        await _db.SaveChangesAsync(ct);
        return await ReadResponseAsync(metaId, ct);
    }

    private async Task<Aporte> FindAporteOwnedAsync(Guid metaId, Guid aporteId, CancellationToken ct) =>
        await _db.Aportes.FirstOrDefaultAsync(a => a.Id == aporteId && a.MetaId == metaId && a.UserId == _currentUser.Id, ct)
        ?? throw new NotFoundException("Aporte", aporteId);

    // Leitura (sem rastreamento) para respostas.
    private async Task<MetaResponse> ReadResponseAsync(Guid id, CancellationToken ct) =>
        ToResponse(await _db.Metas.AsNoTracking().Include(m => m.Aportes)
            .FirstOrDefaultAsync(m => m.Id == id && m.UserId == _currentUser.Id, ct)
            ?? throw new NotFoundException("Meta", id));

    // Rastreado — usado por update/delete.
    private async Task<Meta> FindOwnedAsync(Guid id, CancellationToken ct) =>
        await _db.Metas.Include(m => m.Aportes)
            .FirstOrDefaultAsync(m => m.Id == id && m.UserId == _currentUser.Id, ct)
        ?? throw new NotFoundException("Meta", id);

    private static MetaResponse ToResponse(Meta m) => new(
        m.Id, m.Objetivo, m.Cor, m.Icon, m.ValorTotal, m.DataLimite,
        m.Aportes.Sum(a => a.Valor),
        m.Aportes.OrderByDescending(a => a.Data)
            .Select(a => new AporteResponse(a.Id, a.Data, a.Valor)).ToList());
}
