using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Koin.Api.Data.Configurations;

public class MetaConfiguration : IEntityTypeConfiguration<Meta>
{
    public void Configure(EntityTypeBuilder<Meta> builder)
    {
        builder.ToTable("metas");
        builder.HasKey(m => m.Id);
        builder.Property(m => m.UserId).IsRequired().HasMaxLength(64);
        builder.Property(m => m.Objetivo).IsRequired().HasMaxLength(80);
        builder.Property(m => m.Cor).IsRequired().HasMaxLength(32);
        builder.Property(m => m.Icon).IsRequired().HasMaxLength(40);
        builder.Property(m => m.ValorTotal).HasColumnType("numeric(18,2)");
        builder.HasIndex(m => m.UserId);

        builder.HasMany(m => m.Aportes)
            .WithOne(a => a.Meta!)
            .HasForeignKey(a => a.MetaId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class AporteConfiguration : IEntityTypeConfiguration<Aporte>
{
    public void Configure(EntityTypeBuilder<Aporte> builder)
    {
        builder.ToTable("aportes");
        builder.HasKey(a => a.Id);
        builder.Property(a => a.UserId).IsRequired().HasMaxLength(64);
        builder.Property(a => a.Valor).HasColumnType("numeric(18,2)");
        builder.HasIndex(a => a.MetaId);
    }
}
