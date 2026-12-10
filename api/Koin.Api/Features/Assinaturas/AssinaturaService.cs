using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Lancamentos;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Assinaturas;

/// <summary>
/// Gerencia assinaturas (recorrências no cartão): listagem com total mensal,
/// reajuste, renovação (blocos de 12 meses) e encerramento. Tudo escopado por
/// <c>_currentUser.Id</c>. Uma assinatura é identificada por <c>RecorrenciaId</c>
/// entre lançamentos com <c>CartaoId != null</c> e <c>Recorrente</c>.
/// </summary>
public class AssinaturaService : IAssinaturaService
{
    private const int Horizonte = 12;

    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public AssinaturaService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<AssinaturaResponse>> ListAsync(CancellationToken ct = default)
    {
        var ocorrencias = await _db.Lancamentos.AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.CartaoId != null && l.Recorrente && l.RecorrenciaId != null)
            .Include(l => l.Categoria)
            .ToListAsync(ct);

        var cartoes = await _db.Cartoes.AsNoTracking()
            .Where(c => c.UserId == _currentUser.Id)
            .ToDictionaryAsync(c => c.Id, ct);

        var competenciaAtual = PrimeiroDiaDoMesAtual();

        return ocorrencias
            .GroupBy(l => l.RecorrenciaId!.Value)
            .Select(g =>
            {
                var serie = g.OrderBy(l => l.Data).ToList();
                var ultima = serie[^1];
                var futuras = serie.Where(l => l.Data >= competenciaAtual).ToList();
                cartoes.TryGetValue(ultima.CartaoId!.Value, out var cartao);
                var cat = ultima.Categoria;

                return new AssinaturaResponse(
                    g.Key,
                    ultima.Descricao,
                    ultima.Valor, // valor atual (reflete o último reajuste)
                    ultima.CartaoId.Value, // já checado via TryGetValue acima
                    cartao?.Nome ?? "—",
                    cartao?.Cor ?? "#64748b",
                    cat == null ? null : new CategoriaResumo(cat.Id, cat.Nome, cat.Cor, cat.Icon),
                    serie[0].Data,
                    ultima.Data,
                    futuras.Count > 0 ? futuras[0].Data : null,
                    futuras.Count,
                    futuras.Count == 0);
            })
            .OrderByDescending(a => a.Expirada) // expiradas primeiro (precisam de ação)
            .ThenBy(a => a.Descricao)
            .ToList();
    }

    public async Task ReajustarAsync(Guid recorrenciaId, ReajustarAssinaturaRequest request, CancellationToken ct = default)
    {
        var afetadas = await SerieOwnedAsync(recorrenciaId, ct);
        var daCompetencia = afetadas.Where(l => l.Data >= request.APartirDe).ToList();
        foreach (var l in daCompetencia)
            l.Valor = request.Valor;
        await _db.SaveChangesAsync(ct);
    }

    public async Task EditarAsync(Guid recorrenciaId, EditarAssinaturaRequest request, CancellationToken ct = default)
    {
        var serie = await SerieOwnedAsync(recorrenciaId, ct);

        // Cartão destino precisa ser do usuário (anti-IDOR); idem categoria, se informada.
        var cartaoDoUsuario = await _db.Cartoes.AsNoTracking()
            .AnyAsync(c => c.Id == request.CartaoId && c.UserId == _currentUser.Id, ct);
        if (!cartaoDoUsuario)
            throw new NotFoundException("Cartão", request.CartaoId);

        if (request.CategoriaId is Guid categoriaId)
        {
            var categoriaDoUsuario = await _db.Categorias.AsNoTracking()
                .AnyAsync(c => c.Id == categoriaId && c.UserId == _currentUser.Id, ct);
            if (!categoriaDoUsuario)
                throw new NotFoundException("Categoria", categoriaId);
        }

        var descricao = request.Descricao.Trim();
        foreach (var l in serie)
        {
            l.Descricao = descricao;
            l.CartaoId = request.CartaoId;
            l.CategoriaId = request.CategoriaId;
        }
        await _db.SaveChangesAsync(ct);
    }

    public async Task RenovarAsync(Guid recorrenciaId, CancellationToken ct = default)
    {
        var serie = await SerieOwnedAsync(recorrenciaId, ct);
        var ultima = serie.OrderBy(l => l.Data).Last();

        for (var i = 1; i <= Horizonte; i++)
        {
            _db.Lancamentos.Add(new Lancamento
            {
                UserId = _currentUser.Id,
                Data = ultima.Data.AddMonths(i),
                Descricao = ultima.Descricao,
                Valor = ultima.Valor,
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
                Pago = false,
                CategoriaId = ultima.CategoriaId,
                CartaoId = ultima.CartaoId,
                Recorrente = true,
                RecorrenciaId = recorrenciaId,
            });
        }
        await _db.SaveChangesAsync(ct);
    }

    public async Task EncerrarAsync(Guid recorrenciaId, DateOnly aPartirDe, CancellationToken ct = default)
    {
        var serie = await SerieOwnedAsync(recorrenciaId, ct);
        var remover = serie.Where(l => l.Data >= aPartirDe).ToList();
        if (remover.Count > 0)
        {
            _db.Lancamentos.RemoveRange(remover);
            await _db.SaveChangesAsync(ct);
        }
    }

    /// <summary>Carrega (rastreado) a série da assinatura do usuário; 404 se não existir.</summary>
    private async Task<List<Lancamento>> SerieOwnedAsync(Guid recorrenciaId, CancellationToken ct)
    {
        var serie = await _db.Lancamentos
            .Where(l => l.UserId == _currentUser.Id && l.RecorrenciaId == recorrenciaId && l.CartaoId != null && l.Recorrente)
            .ToListAsync(ct);
        if (serie.Count == 0)
            throw new NotFoundException("Assinatura", recorrenciaId);
        return serie;
    }

    private static DateOnly PrimeiroDiaDoMesAtual()
    {
        var hoje = DateOnly.FromDateTime(DateTime.UtcNow);
        return new DateOnly(hoje.Year, hoje.Month, 1);
    }
}
