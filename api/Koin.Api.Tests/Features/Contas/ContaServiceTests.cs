using System.ComponentModel.DataAnnotations;
using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Contas;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Contas;

public class ContaServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    private static ContaService ServiceFor(KoinDbContext db, string userId) =>
        new(db, new StubCurrentUser(userId));

    private static Conta Seed(KoinDbContext db, string userId, string nome, decimal saldo)
    {
        var c = new Conta { UserId = userId, Nome = nome, Tipo = TipoConta.Corrente, Cor = "#1", Saldo = saldo };
        db.Contas.Add(c);
        db.SaveChanges();
        return c;
    }

    [Fact]
    public async Task TransferirAsync_deve_mover_saldo_entre_as_contas()
    {
        using var db = TestDb.Create();
        var origem = Seed(db, UserA, "Nubank", 1000);
        var destino = Seed(db, UserA, "Rico", 200);

        await ServiceFor(db, UserA).TransferirAsync(new TransferenciaRequest(origem.Id, destino.Id, 300));

        Assert.Equal(700, db.Contas.Single(c => c.Id == origem.Id).Saldo);
        Assert.Equal(500, db.Contas.Single(c => c.Id == destino.Id).Saldo);
    }

    [Fact]
    public async Task TransferirAsync_para_a_mesma_conta_deve_lancar_Validation()
    {
        using var db = TestDb.Create();
        var conta = Seed(db, UserA, "Nubank", 1000);

        await Assert.ThrowsAsync<ValidationException>(() =>
            ServiceFor(db, UserA).TransferirAsync(new TransferenciaRequest(conta.Id, conta.Id, 100)));
    }

    [Fact]
    public async Task TransferirAsync_com_conta_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var minha = Seed(db, UserA, "Nubank", 1000);
        var deB = Seed(db, UserB, "Secreta", 500);

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserA).TransferirAsync(new TransferenciaRequest(minha.Id, deB.Id, 100)));
    }

    [Fact]
    public async Task ListAsync_deve_retornar_apenas_contas_do_usuario()
    {
        using var db = TestDb.Create();
        Seed(db, UserA, "Nubank", 100);
        Seed(db, UserB, "Outro", 100);

        Assert.Single(await ServiceFor(db, UserA).ListAsync());
    }
}
