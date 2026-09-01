using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Data;

/// <summary>
/// Contexto de dados do Koin. Novas entidades entram como DbSet aqui, com a
/// configuração Fluent em Data/Configurations. CreatedAt/UpdatedAt são
/// preenchidos automaticamente no SaveChanges.
/// </summary>
public class KoinDbContext : DbContext
{
    public KoinDbContext(DbContextOptions<KoinDbContext> options) : base(options)
    {
    }

    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<Lancamento> Lancamentos => Set<Lancamento>();
    public DbSet<Cartao> Cartoes => Set<Cartao>();
    public DbSet<Conta> Contas => Set<Conta>();
    public DbSet<Meta> Metas => Set<Meta>();
    public DbSet<Aporte> Aportes => Set<Aporte>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(KoinDbContext).Assembly);
    }

    public override int SaveChanges()
    {
        StampTimestamps();
        return base.SaveChanges();
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        StampTimestamps();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void StampTimestamps()
    {
        var now = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
                entry.Entity.CreatedAt = now;
            if (entry.State is EntityState.Added or EntityState.Modified)
                entry.Entity.UpdatedAt = now;
        }
    }
}
