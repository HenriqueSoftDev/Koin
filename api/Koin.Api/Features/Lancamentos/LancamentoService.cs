using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Lancamentos;

/// <summary>
/// Regras de negócio de Lançamentos. Como em Categorias, toda operação é escopada
/// por <c>_currentUser.Id</c>. Uma categoria só pode ser vinculada se pertencer ao
/// próprio usuário. Entradas não têm classe nem forma de pagamento (normalizado).
/// </summary>
public class LancamentoService : ILancamentoService
{
    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public LancamentoService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<LancamentoResponse>> ListByMonthAsync(int ano, int mes, CancellationToken ct = default)
    {
        return await _db.Lancamentos
            .AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.Data.Year == ano && l.Data.Month == mes)
            .OrderByDescending(l => l.Data).ThenByDescending(l => l.CreatedAt)
            .Select(l => new LancamentoResponse(
                l.Id, l.Data, l.Descricao, l.Valor, l.Tipo, l.Classe, l.FormaPagamento, l.Pago, l.Recorrente,
                l.Categoria == null ? null : new CategoriaResumo(l.Categoria.Id, l.Categoria.Nome, l.Categoria.Cor, l.Categoria.Icon),
                l.ParcelaAtual, l.ParcelaTotal))
            .ToListAsync(ct);
    }

    public async Task<LancamentoResponse> CreateAsync(CreateLancamentoRequest request, CancellationToken ct = default)
    {
        var categoria = await ResolveCategoriaAsync(request.CategoriaId, ct);
        var entrada = request.Tipo == TipoLancamento.Entrada;

        var lancamento = new Lancamento
        {
            UserId = _currentUser.Id,
            Data = request.Data,
            Descricao = request.Descricao.Trim(),
            Valor = request.Valor,
            Tipo = request.Tipo,
            Classe = entrada ? null : request.Classe,
            FormaPagamento = entrada ? null : request.FormaPagamento,
            Pago = entrada ? true : request.Pago,
            CategoriaId = categoria?.Id,
            Recorrente = request.Recorrente,
        };

        _db.Lancamentos.Add(lancamento);
        await _db.SaveChangesAsync(ct);
        return ToResponse(lancamento, categoria);
    }

    public async Task<LancamentoResponse> UpdateAsync(Guid id, UpdateLancamentoRequest request, CancellationToken ct = default)
    {
        var lancamento = await FindOwnedAsync(id, ct);
        var categoria = await ResolveCategoriaAsync(request.CategoriaId, ct);
        var entrada = lancamento.Tipo == TipoLancamento.Entrada;

        lancamento.Data = request.Data;
        lancamento.Descricao = request.Descricao.Trim();
        lancamento.Valor = request.Valor;
        lancamento.Classe = entrada ? null : request.Classe;
        lancamento.FormaPagamento = entrada ? null : request.FormaPagamento;
        lancamento.CategoriaId = categoria?.Id;

        await _db.SaveChangesAsync(ct);
        return ToResponse(lancamento, categoria);
    }

    public async Task<LancamentoResponse> SetPagoAsync(Guid id, bool pago, CancellationToken ct = default)
    {
        var lancamento = await FindOwnedAsync(id, ct);
        lancamento.Pago = pago;
        await _db.SaveChangesAsync(ct);

        var categoria = lancamento.CategoriaId is Guid catId
            ? await _db.Categorias.AsNoTracking().FirstOrDefaultAsync(c => c.Id == catId, ct)
            : null;
        return ToResponse(lancamento, categoria);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var lancamento = await FindOwnedAsync(id, ct);
        _db.Lancamentos.Remove(lancamento);
        await _db.SaveChangesAsync(ct);
    }

    private async Task<Lancamento> FindOwnedAsync(Guid id, CancellationToken ct) =>
        await _db.Lancamentos.FirstOrDefaultAsync(l => l.Id == id && l.UserId == _currentUser.Id, ct)
        ?? throw new NotFoundException("Lançamento", id);

    /// <summary>Valida que a categoria (se informada) pertence ao usuário.</summary>
    private async Task<Categoria?> ResolveCategoriaAsync(Guid? categoriaId, CancellationToken ct)
    {
        if (categoriaId is not Guid id)
            return null;

        return await _db.Categorias.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id && c.UserId == _currentUser.Id, ct)
               ?? throw new NotFoundException("Categoria", id);
    }

    private static LancamentoResponse ToResponse(Lancamento l, Categoria? categoria) =>
        new(l.Id, l.Data, l.Descricao, l.Valor, l.Tipo, l.Classe, l.FormaPagamento, l.Pago, l.Recorrente,
            categoria == null ? null : new CategoriaResumo(categoria.Id, categoria.Nome, categoria.Cor, categoria.Icon),
            l.ParcelaAtual, l.ParcelaTotal);
}
