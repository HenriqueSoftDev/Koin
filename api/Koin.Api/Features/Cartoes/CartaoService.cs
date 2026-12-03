using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Lancamentos;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Features.Cartoes;

/// <summary>
/// Cartões do usuário e o cálculo de fatura. A "fatura aberta" é o total da
/// competência atualmente em aberto (hoje vs. dia de fechamento). O "limite usado"
/// soma a fatura aberta + as parcelas futuras ainda em aberto.
/// </summary>
public class CartaoService : ICartaoService
{
    private readonly KoinDbContext _db;
    private readonly ICurrentUser _currentUser;

    public CartaoService(KoinDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<CartaoResponse>> ListAsync(CancellationToken ct = default)
    {
        var cartoes = await _db.Cartoes.AsNoTracking()
            .Where(c => c.UserId == _currentUser.Id)
            .OrderBy(c => c.Nome)
            .ToListAsync(ct);

        // Uma leitura das parcelas de cartão do usuário; agrega por cartão em memória.
        var parcelas = await _db.Lancamentos.AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.CartaoId != null)
            .Select(l => new { CartaoId = l.CartaoId!.Value, l.Data, l.Valor })
            .ToListAsync(ct);

        var hoje = DateOnly.FromDateTime(DateTime.UtcNow);
        return cartoes.Select(c =>
        {
            var aberta = Faturas.PrimeiraCompetencia(hoje, c.DiaFechamento);
            var doCartao = parcelas.Where(p => p.CartaoId == c.Id).ToList();
            var faturaAberta = doCartao.Where(p => p.Data.Year == aberta.Year && p.Data.Month == aberta.Month).Sum(p => p.Valor);
            var limiteUsado = doCartao.Where(p => p.Data >= aberta).Sum(p => p.Valor);
            return ToResponse(c, faturaAberta, limiteUsado);
        }).ToList();
    }

    public async Task<CartaoResponse> GetAsync(Guid id, CancellationToken ct = default)
    {
        var cartao = await FindOwnedAsync(id, ct);
        var hoje = DateOnly.FromDateTime(DateTime.UtcNow);
        var aberta = Faturas.PrimeiraCompetencia(hoje, cartao.DiaFechamento);

        var doCartao = await _db.Lancamentos.AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.CartaoId == id)
            .Select(l => new { l.Data, l.Valor })
            .ToListAsync(ct);

        var faturaAberta = doCartao.Where(p => p.Data.Year == aberta.Year && p.Data.Month == aberta.Month).Sum(p => p.Valor);
        var limiteUsado = doCartao.Where(p => p.Data >= aberta).Sum(p => p.Valor);
        return ToResponse(cartao, faturaAberta, limiteUsado);
    }

    public async Task<CartaoResponse> CreateAsync(CreateCartaoRequest request, CancellationToken ct = default)
    {
        var cartao = new Cartao
        {
            UserId = _currentUser.Id,
            Nome = request.Nome.Trim(),
            Cor = request.Cor.Trim(),
            Limite = request.Limite,
            DiaFechamento = request.DiaFechamento,
            DiaVencimento = request.DiaVencimento,
        };
        _db.Cartoes.Add(cartao);
        await _db.SaveChangesAsync(ct);
        return ToResponse(cartao, 0, 0);
    }

    public async Task<CartaoResponse> UpdateAsync(Guid id, UpdateCartaoRequest request, CancellationToken ct = default)
    {
        var cartao = await FindOwnedAsync(id, ct);
        cartao.Nome = request.Nome.Trim();
        cartao.Cor = request.Cor.Trim();
        cartao.Limite = request.Limite;
        cartao.DiaFechamento = request.DiaFechamento;
        cartao.DiaVencimento = request.DiaVencimento;
        await _db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var cartao = await FindOwnedAsync(id, ct);
        _db.Cartoes.Remove(cartao);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<FaturaResponse> GetFaturaAsync(Guid cartaoId, int ano, int mes, CancellationToken ct = default)
    {
        _ = await FindOwnedAsync(cartaoId, ct); // garante posse

        var itens = await _db.Lancamentos.AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.CartaoId == cartaoId && l.Data.Year == ano && l.Data.Month == mes)
            .OrderBy(l => l.Data)
            .Select(l => new FaturaItem(
                l.Id, l.Data, l.Descricao, l.Valor, l.ParcelaAtual, l.ParcelaTotal, l.Recorrente,
                l.Categoria == null ? null : new CategoriaResumo(l.Categoria.Id, l.Categoria.Nome, l.Categoria.Cor, l.Categoria.Icon)))
            .ToListAsync(ct);

        return new FaturaResponse(ano, mes, itens.Sum(i => i.Valor), itens);
    }

    public async Task<IReadOnlyList<CompraResponse>> ListComprasAsync(Guid cartaoId, CancellationToken ct = default)
    {
        _ = await FindOwnedAsync(cartaoId, ct); // garante posse

        var parcelas = await _db.Lancamentos.AsNoTracking()
            .Where(l => l.UserId == _currentUser.Id && l.CartaoId == cartaoId && l.CompraId != null && l.ParcelaTotal > 1)
            .Include(l => l.Categoria)
            .ToListAsync(ct);

        return parcelas
            .GroupBy(l => l.CompraId!.Value)
            .Select(g => BuildCompraResponse(g.Key, g.ToList()))
            .OrderByDescending(c => c.PrimeiraData)
            .ToList();
    }

    public async Task<RecomporCompraResponse> RecomporCompraAsync(Guid cartaoId, Guid compraId, CancellationToken ct = default)
    {
        var cartao = await FindOwnedAsync(cartaoId, ct);

        var presentes = await _db.Lancamentos
            .Where(l => l.UserId == _currentUser.Id && l.CartaoId == cartaoId && l.CompraId == compraId)
            .ToListAsync(ct);

        if (presentes.Count == 0)
            throw new NotFoundException("Compra", compraId);

        var modelo = presentes[0];
        var n = modelo.ParcelaTotal ?? presentes.Count;
        var numerosPresentes = presentes.Select(p => p.ParcelaAtual ?? 0).ToHashSet();
        var faltantes = Enumerable.Range(1, n).Where(i => !numerosPresentes.Contains(i)).ToList();
        if (faltantes.Count == 0)
            return new RecomporCompraResponse(0, Array.Empty<int>());

        // Reconstrói a competência da 1ª parcela a partir de uma parcela existente:
        // a data de cada parcela cai em competências (meses) consecutivas.
        var referencia = presentes.OrderBy(p => p.ParcelaAtual).First();
        var refNumero = referencia.ParcelaAtual ?? 1;
        var primeiraCompetencia = new DateOnly(referencia.Data.Year, referencia.Data.Month, 1).AddMonths(-(refNumero - 1));
        var diaCompra = presentes.Max(p => p.Data.Day); // melhor estimativa do dia original

        // Parcelas "não-primeira" têm valor igual; a 1ª pode conter o ajuste de centavos.
        var valorBase = presentes.FirstOrDefault(p => p.ParcelaAtual != 1)?.Valor ?? modelo.Valor;

        foreach (var numero in faltantes)
        {
            var competencia = primeiraCompetencia.AddMonths(numero - 1);
            var dia = Math.Min(diaCompra, DateTime.DaysInMonth(competencia.Year, competencia.Month));
            _db.Lancamentos.Add(new Lancamento
            {
                UserId = _currentUser.Id,
                Data = new DateOnly(competencia.Year, competencia.Month, dia),
                Descricao = modelo.Descricao,
                Valor = valorBase,
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
                Pago = false,
                CategoriaId = modelo.CategoriaId,
                CartaoId = cartao.Id,
                CompraId = compraId,
                ParcelaAtual = numero,
                ParcelaTotal = n,
            });
        }

        await _db.SaveChangesAsync(ct);
        return new RecomporCompraResponse(faltantes.Count, faltantes);
    }

    private static CompraResponse BuildCompraResponse(Guid compraId, List<Lancamento> parcelas)
    {
        var modelo = parcelas[0];
        var n = modelo.ParcelaTotal ?? parcelas.Count;
        var presentes = parcelas.Select(p => p.ParcelaAtual ?? 0).ToHashSet();
        var faltantes = Enumerable.Range(1, n).Where(i => !presentes.Contains(i)).ToList();
        var valorParcela = parcelas.FirstOrDefault(p => p.ParcelaAtual != 1)?.Valor ?? modelo.Valor;
        var cat = modelo.Categoria;

        return new CompraResponse(
            compraId,
            modelo.Descricao,
            parcelas.Min(p => p.Data),
            valorParcela,
            valorParcela * n,
            n,
            parcelas.Count,
            faltantes,
            faltantes.Count == 0,
            cat == null ? null : new CategoriaResumo(cat.Id, cat.Nome, cat.Cor, cat.Icon));
    }

    private async Task<Cartao> FindOwnedAsync(Guid id, CancellationToken ct) =>
        await _db.Cartoes.FirstOrDefaultAsync(c => c.Id == id && c.UserId == _currentUser.Id, ct)
        ?? throw new NotFoundException("Cartão", id);

    private static CartaoResponse ToResponse(Cartao c, decimal faturaAberta, decimal limiteUsado) =>
        new(c.Id, c.Nome, c.Cor, c.Limite, c.DiaFechamento, c.DiaVencimento, faturaAberta, limiteUsado);
}
