using Koin.Api.Common;
using Koin.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Koin.Api.Tests.Support;

/// <summary>Cria um KoinDbContext InMemory isolado por teste.</summary>
public static class TestDb
{
    public static KoinDbContext Create() =>
        new(new DbContextOptionsBuilder<KoinDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options);
}

/// <summary>ICurrentUser fixo para simular o usuário logado nos testes.</summary>
public sealed class StubCurrentUser : ICurrentUser
{
    public StubCurrentUser(string id) => Id = id;
    public string Id { get; }
}
