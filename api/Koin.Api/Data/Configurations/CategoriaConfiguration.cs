using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Koin.Api.Data.Configurations;

public class CategoriaConfiguration : IEntityTypeConfiguration<Categoria>
{
    public void Configure(EntityTypeBuilder<Categoria> builder)
    {
        builder.ToTable("categorias");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.UserId).IsRequired().HasMaxLength(64);
        builder.Property(c => c.Nome).IsRequired().HasMaxLength(60);
        builder.Property(c => c.Cor).IsRequired().HasMaxLength(32);
        builder.Property(c => c.Icon).IsRequired().HasMaxLength(40);
        builder.Property(c => c.Descricao).HasMaxLength(280);
        builder.Property(c => c.Tipo).HasConversion<int>();

        // Consulta sempre parte do dono; e nome único por usuário+tipo.
        builder.HasIndex(c => new { c.UserId, c.Tipo, c.Nome }).IsUnique();
    }
}
