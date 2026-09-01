using Koin.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Koin.Api.Data.Configurations;

public class CartaoConfiguration : IEntityTypeConfiguration<Cartao>
{
    public void Configure(EntityTypeBuilder<Cartao> builder)
    {
        builder.ToTable("cartoes");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.UserId).IsRequired().HasMaxLength(64);
        builder.Property(c => c.Nome).IsRequired().HasMaxLength(60);
        builder.Property(c => c.Cor).IsRequired().HasMaxLength(32);
        builder.Property(c => c.Limite).HasColumnType("numeric(18,2)");

        builder.HasIndex(c => c.UserId);
    }
}
