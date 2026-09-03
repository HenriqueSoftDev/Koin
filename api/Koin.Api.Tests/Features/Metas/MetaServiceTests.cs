using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Features.Metas;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Metas;

public class MetaServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    private static MetaService ServiceFor(KoinDbContext db, string userId) =>
        new(db, new StubCurrentUser(userId));

    private static CreateMetaRequest NovaMeta() =>
        new("Reserva", "var(--c-green)", "wallet", 20000m, new DateOnly(2027, 12, 1));

    [Fact]
    public async Task AddAporteAsync_deve_somar_no_aportado()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var meta = await service.CreateAsync(NovaMeta());

        await service.AddAporteAsync(meta.Id, new CreateAporteRequest(2000m, new DateOnly(2026, 8, 5)));
        var atualizada = await service.AddAporteAsync(meta.Id, new CreateAporteRequest(1500m, new DateOnly(2026, 9, 5)));

        Assert.Equal(3500m, atualizada.Aportado);
        Assert.Equal(2, atualizada.Aportes.Count);
    }

    [Fact]
    public async Task AddAporteAsync_em_meta_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var metaB = new Meta { UserId = UserB, Objetivo = "Secreta", Cor = "#1", Icon = "wallet", ValorTotal = 100, DataLimite = new DateOnly(2027, 1, 1) };
        db.Metas.Add(metaB);
        await db.SaveChangesAsync();

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserA).AddAporteAsync(metaB.Id, new CreateAporteRequest(100m, new DateOnly(2026, 8, 5))));
    }

    [Fact]
    public async Task UpdateAporteAsync_deve_alterar_valor_e_recalcular_o_aportado()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var meta = await service.CreateAsync(NovaMeta());
        var comAporte = await service.AddAporteAsync(meta.Id, new CreateAporteRequest(2000m, new DateOnly(2026, 8, 5)));
        var aporteId = comAporte.Aportes[0].Id;

        var atualizada = await service.UpdateAporteAsync(meta.Id, aporteId, new CreateAporteRequest(2500m, new DateOnly(2026, 8, 10)));

        Assert.Equal(2500m, atualizada.Aportado);
        Assert.Equal(new DateOnly(2026, 8, 10), atualizada.Aportes[0].Data);
    }

    [Fact]
    public async Task DeleteAporteAsync_deve_remover_e_recalcular_o_aportado()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var meta = await service.CreateAsync(NovaMeta());
        await service.AddAporteAsync(meta.Id, new CreateAporteRequest(2000m, new DateOnly(2026, 8, 5)));
        var comDois = await service.AddAporteAsync(meta.Id, new CreateAporteRequest(1500m, new DateOnly(2026, 9, 5)));
        var alvo = comDois.Aportes.First(a => a.Valor == 1500m).Id;

        var atualizada = await service.DeleteAporteAsync(meta.Id, alvo);

        Assert.Equal(2000m, atualizada.Aportado);
        Assert.Single(atualizada.Aportes);
    }

    [Fact]
    public async Task UpdateAporteAsync_de_meta_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var meta = await ServiceFor(db, UserA).CreateAsync(NovaMeta());
        var comAporte = await ServiceFor(db, UserA).AddAporteAsync(meta.Id, new CreateAporteRequest(2000m, new DateOnly(2026, 8, 5)));
        var aporteId = comAporte.Aportes[0].Id;

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserB).UpdateAporteAsync(meta.Id, aporteId, new CreateAporteRequest(1m, new DateOnly(2026, 8, 6))));
    }

    [Fact]
    public async Task ListAsync_deve_retornar_apenas_metas_do_usuario()
    {
        using var db = TestDb.Create();
        await ServiceFor(db, UserA).CreateAsync(NovaMeta());
        db.Metas.Add(new Meta { UserId = UserB, Objetivo = "Outro", Cor = "#1", Icon = "wallet", ValorTotal = 100, DataLimite = new DateOnly(2027, 1, 1) });
        await db.SaveChangesAsync();

        Assert.Single(await ServiceFor(db, UserA).ListAsync());
    }

    [Fact]
    public async Task UpdateAsync_deve_alterar_os_campos_da_meta()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var meta = await service.CreateAsync(NovaMeta());

        var atualizada = await service.UpdateAsync(meta.Id,
            new UpdateMetaRequest("Reserva de emergência", "var(--c-blue)", "target", 30000m, new DateOnly(2028, 6, 1)));

        Assert.Equal("Reserva de emergência", atualizada.Objetivo);
        Assert.Equal("target", atualizada.Icon);
        Assert.Equal(30000m, atualizada.ValorTotal);
    }

    [Fact]
    public async Task DeleteAsync_deve_remover_a_meta()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);
        var meta = await service.CreateAsync(NovaMeta());

        await service.DeleteAsync(meta.Id);

        Assert.Empty(db.Metas);
    }

    [Fact]
    public async Task UpdateAsync_de_meta_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var meta = await ServiceFor(db, UserA).CreateAsync(NovaMeta());

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserB).UpdateAsync(meta.Id, new UpdateMetaRequest("x", "#1", "wallet", 1m, new DateOnly(2028, 1, 1))));
    }
}
