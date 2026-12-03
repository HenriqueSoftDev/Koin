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

    public async Task<LancamentoResponse> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await _db.Lancamentos
            .AsNoTracking()
            .Where(l => l.Id == id && l.UserId == _currentUser.Id)
            .Select(l => new LancamentoResponse(
                l.Id, l.Data, l.Descricao, l.Valor, l.Tipo, l.Classe, l.FormaPagamento, l.Pago, l.Recorrente,
                l.Categoria == null ? null : new CategoriaResumo(l.Categoria.Id, l.Categoria.Nome, l.Categoria.Cor, l.Categoria.Icon),
                l.ParcelaAtual, l.ParcelaTotal))
            .FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Lançamento", id);
    }

    /// <summary>Quantas ocorrências futuras uma recorrência materializa (o mês atual + 11).</summary>
    private const int HorizonteRecorrencia = 12;

    public async Task<LancamentoResponse> CreateAsync(CreateLancamentoRequest request, CancellationToken ct = default)
    {
        var categoria = await ResolveCategoriaAsync(request.CategoriaId, ct);

        // Casos: no cartão pode ser assinatura (recorrência mensal com valor cheio na
        // fatura) ou compra parcelada (divide o total em N parcelas); fora do cartão,
        // recorrente (materializa 12 meses) ou lançamento único.
        Lancamento? primeiro;
        if (request.Tipo == TipoLancamento.Saida && request.Classe == ClasseSaida.Cartao)
            primeiro = request.Recorrente
                ? await AddAssinaturaCartaoAsync(request, categoria, ct)
                : await AddCompraCartaoAsync(request, categoria, ct);
        else if (request.Recorrente)
            primeiro = AddSerieRecorrente(request, categoria);
        else
        {
            primeiro = BuildLancamento(request, categoria, request.Data, recorrenciaId: null);
            _db.Lancamentos.Add(primeiro);
        }

        await _db.SaveChangesAsync(ct);
        return ToResponse(primeiro, categoria);
    }

    private Lancamento AddSerieRecorrente(CreateLancamentoRequest request, Categoria? categoria)
    {
        var recorrenciaId = Guid.NewGuid();
        Lancamento? primeiro = null;
        for (var i = 0; i < HorizonteRecorrencia; i++)
        {
            var l = BuildLancamento(request, categoria, request.Data.AddMonths(i), recorrenciaId);
            _db.Lancamentos.Add(l);
            primeiro ??= l;
        }
        return primeiro!;
    }

    private async Task<Lancamento> AddCompraCartaoAsync(CreateLancamentoRequest request, Categoria? categoria, CancellationToken ct)
    {
        var cartao = await _db.Cartoes.AsNoTracking().FirstOrDefaultAsync(c => c.Id == request.CartaoId && c.UserId == _currentUser.Id, ct)
                     ?? throw new NotFoundException("Cartão", request.CartaoId ?? Guid.Empty);

        var n = request.Parcelas is int p && p > 0 ? p : 1;
        var valores = Faturas.Parcelar(request.Valor, n);
        var compraId = Guid.NewGuid();
        Lancamento? primeiro = null;

        for (var i = 0; i < n; i++)
        {
            var l = new Lancamento
            {
                UserId = _currentUser.Id,
                Data = Faturas.DataParcela(request.Data, cartao.DiaFechamento, i),
                Descricao = request.Descricao.Trim(),
                Valor = valores[i],
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
                Pago = false,
                CategoriaId = categoria?.Id,
                CartaoId = cartao.Id,
                CompraId = compraId,
                ParcelaAtual = i + 1,
                ParcelaTotal = n,
            };
            _db.Lancamentos.Add(l);
            primeiro ??= l;
        }
        return primeiro!;
    }

    /// <summary>
    /// Assinatura no cartão (Netflix, TotalPass…): recorrência mensal que cai na
    /// fatura. Diferente da compra parcelada, cada mês recebe o VALOR CHEIO (não
    /// divide), agrupado por RecorrenciaId e sem número de parcela.
    /// </summary>
    private async Task<Lancamento> AddAssinaturaCartaoAsync(CreateLancamentoRequest request, Categoria? categoria, CancellationToken ct)
    {
        var cartao = await _db.Cartoes.AsNoTracking().FirstOrDefaultAsync(c => c.Id == request.CartaoId && c.UserId == _currentUser.Id, ct)
                     ?? throw new NotFoundException("Cartão", request.CartaoId ?? Guid.Empty);

        var recorrenciaId = Guid.NewGuid();
        Lancamento? primeiro = null;
        for (var i = 0; i < HorizonteRecorrencia; i++)
        {
            var l = new Lancamento
            {
                UserId = _currentUser.Id,
                Data = Faturas.DataParcela(request.Data, cartao.DiaFechamento, i), // competência de cada mês
                Descricao = request.Descricao.Trim(),
                Valor = request.Valor, // valor cheio todo mês
                Tipo = TipoLancamento.Saida,
                Classe = ClasseSaida.Cartao,
                FormaPagamento = FormaPagamento.Cartao,
                Pago = false,
                CategoriaId = categoria?.Id,
                CartaoId = cartao.Id,
                Recorrente = true,
                RecorrenciaId = recorrenciaId,
                // sem ParcelaAtual/ParcelaTotal — não é parcelamento
            };
            _db.Lancamentos.Add(l);
            primeiro ??= l;
        }
        return primeiro!;
    }

    private Lancamento BuildLancamento(CreateLancamentoRequest request, Categoria? categoria, DateOnly data, Guid? recorrenciaId)
    {
        var entrada = request.Tipo == TipoLancamento.Entrada;
        return new Lancamento
        {
            UserId = _currentUser.Id,
            Data = data,
            Descricao = request.Descricao.Trim(),
            Valor = request.Valor,
            Tipo = request.Tipo,
            Classe = entrada ? null : request.Classe,
            FormaPagamento = entrada ? null : request.FormaPagamento,
            Pago = entrada ? true : request.Pago,
            CategoriaId = categoria?.Id,
            Recorrente = request.Recorrente,
            RecorrenciaId = recorrenciaId,
        };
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
