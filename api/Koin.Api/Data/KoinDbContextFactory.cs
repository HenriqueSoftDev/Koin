using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Koin.Api.Data;

/// <summary>
/// Factory de design-time usada apenas pelas ferramentas do EF (dotnet ef) para
/// gerar/aplicar migrations. Não conecta ao banco ao gerar migrations; usa a
/// connection string de ConnectionStrings__Default se existir, senão um
/// placeholder (suficiente para o provider Npgsql construir o modelo).
/// </summary>
public class KoinDbContextFactory : IDesignTimeDbContextFactory<KoinDbContext>
{
    public KoinDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__Default")
            ?? "Host=localhost;Port=5432;Database=koin;Username=postgres;Password=postgres";

        var options = new DbContextOptionsBuilder<KoinDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        return new KoinDbContext(options);
    }
}
