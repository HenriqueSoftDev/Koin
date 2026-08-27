using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Data;

/// <summary>
/// Contexto de dados do Koin. As entidades (Conta, Cartao, Categoria,
/// Lancamento, Compra, Parcela, Meta, Aporte, Transferencia) serao adicionadas
/// como DbSet na Etapa 6+ do guia, junto das migrations correspondentes.
/// </summary>
public class KoinDbContext : DbContext
{
    public KoinDbContext(DbContextOptions<KoinDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
    }
}
