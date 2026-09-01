using System.ComponentModel.DataAnnotations;
using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Contas;

/// <summary>
/// Contas do usuário (Patrimônio). Saldo é manual e independente dos lançamentos.
/// A transferência move saldo entre duas contas do próprio usuário, de forma atômica.
/// </summary>
public class ContaService : IContaService
{
    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public ContaService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<ContaResponse>> ListAsync(CancellationToken ct = default) =>
        await _db.Contas.AsNoTracking()
            .Where(c => c.UserId == _currentUser.Id)
            .OrderByDescending(c => c.Saldo)
            .Select(c => ToResponse(c))
            .ToListAsync(ct);

    public async Task<ContaResponse> GetAsync(Guid id, CancellationToken ct = default) =>
        ToResponse(await FindOwnedAsync(id, ct));

    public async Task<ContaResponse> CreateAsync(CreateContaRequest request, CancellationToken ct = default)
    {
        var conta = new Conta
        {
            UserId = _currentUser.Id,
            Nome = request.Nome.Trim(),
            Tipo = request.Tipo,
            Cor = request.Cor.Trim(),
            Saldo = request.SaldoInicial,
        };
        _db.Contas.Add(conta);
        await _db.SaveChangesAsync(ct);
        return ToResponse(conta);
    }

    public async Task<ContaResponse> UpdateAsync(Guid id, UpdateContaRequest request, CancellationToken ct = default)
    {
        var conta = await FindOwnedAsync(id, ct);
        conta.Nome = request.Nome.Trim();
        conta.Tipo = request.Tipo;
        conta.Cor = request.Cor.Trim();
        conta.Saldo = request.Saldo;
        await _db.SaveChangesAsync(ct);
        return ToResponse(conta);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var conta = await FindOwnedAsync(id, ct);
        _db.Contas.Remove(conta);
        await _db.SaveChangesAsync(ct);
    }

    public async Task TransferirAsync(TransferenciaRequest request, CancellationToken ct = default)
    {
        if (request.OrigemId == request.DestinoId)
            throw new ValidationException("A conta de origem e destino não podem ser a mesma.");

        var origem = await FindOwnedAsync(request.OrigemId, ct);
        var destino = await FindOwnedAsync(request.DestinoId, ct);

        origem.Saldo -= request.Valor;
        destino.Saldo += request.Valor;
        await _db.SaveChangesAsync(ct);
    }

    private async Task<Conta> FindOwnedAsync(Guid id, CancellationToken ct) =>
        await _db.Contas.FirstOrDefaultAsync(c => c.Id == id && c.UserId == _currentUser.Id, ct)
        ?? throw new NotFoundException("Conta", id);

    private static ContaResponse ToResponse(Conta c) => new(c.Id, c.Nome, c.Tipo, c.Cor, c.Saldo);
}
