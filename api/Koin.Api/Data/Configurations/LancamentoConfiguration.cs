using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Koin.Api.Data.Configurations;

public class LancamentoConfiguration : IEntityTypeConfiguration<Lancamento>
{
    public void Configure(EntityTypeBuilder<Lancamento> builder)
    {
        builder.ToTable("lancamentos");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.UserId).IsRequired().HasMaxLength(64);
        builder.Property(l => l.Descricao).IsRequired().HasMaxLength(120);
        builder.Property(l => l.Valor).HasColumnType("numeric(18,2)");
        builder.Property(l => l.Tipo).HasConversion<int>();
        builder.Property(l => l.Classe).HasConversion<int?>();
        builder.Property(l => l.FormaPagamento).HasConversion<int?>();

        // Consultas do mês partem do dono + data.
        builder.HasIndex(l => new { l.UserId, l.Data });
        builder.HasIndex(l => l.RecorrenciaId);

        // Se a categoria for excluída, o lançamento permanece (fica sem categoria).
        builder.HasOne(l => l.Categoria)
            .WithMany()
            .HasForeignKey(l => l.CategoriaId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
