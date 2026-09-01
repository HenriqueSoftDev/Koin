using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Koin.Api.Data.Configurations;

public class ContaConfiguration : IEntityTypeConfiguration<Conta>
{
    public void Configure(EntityTypeBuilder<Conta> builder)
    {
        builder.ToTable("contas");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.UserId).IsRequired().HasMaxLength(64);
        builder.Property(c => c.Nome).IsRequired().HasMaxLength(60);
        builder.Property(c => c.Cor).IsRequired().HasMaxLength(32);
        builder.Property(c => c.Tipo).HasConversion<int>();
        builder.Property(c => c.Saldo).HasColumnType("numeric(18,2)");
        builder.HasIndex(c => c.UserId);
    }
}
