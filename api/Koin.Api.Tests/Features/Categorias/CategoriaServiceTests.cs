using Koin.Api.Common.Exceptions;
using Koin.Api.Data;
using Koin.Api.Domain.Entities;
using Koin.Api.Domain.Enums;
using Koin.Api.Features.Categorias;
using Koin.Api.Tests.Support;

namespace Koin.Api.Tests.Features.Categorias;

public class CategoriaServiceTests
{
    private const string UserA = "user-a";
    private const string UserB = "user-b";

    private static CategoriaService ServiceFor(KoinDbContext db, string userId) =>
        new(db, new StubCurrentUser(userId));

    [Fact]
    public async Task CreateAsync_deve_persistir_com_o_userId_do_usuario_atual()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);

        var criada = await service.CreateAsync(
            new CreateCategoriaRequest("Mercado", "#2fb46e", "cart", "compras do mês", TipoCategoria.Despesa));

        Assert.NotEqual(Guid.Empty, criada.Id);
        Assert.Equal("Mercado", criada.Nome);
        Assert.Equal("cart", criada.Icon);

        var persistida = Assert.Single(db.Categorias);
        Assert.Equal(UserA, persistida.UserId); // veio do "token", não do request
    }

    [Fact]
    public async Task CreateAsync_deve_remover_espacos_das_bordas()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);

        var criada = await service.CreateAsync(
            new CreateCategoriaRequest("  Lazer  ", "  #22b8cf ", "  ticket  ", "  ", TipoCategoria.Despesa));

        Assert.Equal("Lazer", criada.Nome);
        Assert.Equal("#22b8cf", criada.Cor);
        Assert.Equal("ticket", criada.Icon);
    }

    [Fact]
    public async Task ListAsync_deve_retornar_apenas_categorias_do_usuario_atual()
    {
        using var db = TestDb.Create();
        db.Categorias.AddRange(
            new Categoria { UserId = UserA, Nome = "Mercado", Cor = "#1", Tipo = TipoCategoria.Despesa },
            new Categoria { UserId = UserA, Nome = "Salário", Cor = "#2", Tipo = TipoCategoria.Receita },
            new Categoria { UserId = UserB, Nome = "Secreta", Cor = "#3", Tipo = TipoCategoria.Despesa });
        await db.SaveChangesAsync();

        var lista = await ServiceFor(db, UserA).ListAsync();

        Assert.Equal(2, lista.Count);
        Assert.DoesNotContain(lista, c => c.Nome == "Secreta");
    }

    [Fact]
    public async Task GetAsync_de_categoria_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var deB = new Categoria { UserId = UserB, Nome = "Secreta", Cor = "#3", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(deB);
        await db.SaveChangesAsync();

        // User A tenta acessar categoria do User B -> 404 (proteção contra IDOR)
        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).GetAsync(deB.Id));
    }

    [Fact]
    public async Task UpdateAsync_deve_alterar_os_campos()
    {
        using var db = TestDb.Create();
        var cat = new Categoria { UserId = UserA, Nome = "Mercado", Cor = "#1", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(cat);
        await db.SaveChangesAsync();

        var atualizada = await ServiceFor(db, UserA)
            .UpdateAsync(cat.Id, new UpdateCategoriaRequest("Supermercado", "#2fb46e", "cart", "nova desc"));

        Assert.Equal("Supermercado", atualizada.Nome);
        Assert.Equal("#2fb46e", atualizada.Cor);
        Assert.Equal("nova desc", atualizada.Descricao);
    }

    [Fact]
    public async Task UpdateAsync_de_outro_usuario_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        var deB = new Categoria { UserId = UserB, Nome = "Secreta", Cor = "#3", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(deB);
        await db.SaveChangesAsync();

        await Assert.ThrowsAsync<NotFoundException>(() =>
            ServiceFor(db, UserA).UpdateAsync(deB.Id, new UpdateCategoriaRequest("Hack", "#0", "x", null)));

        Assert.Equal("Secreta", db.Categorias.Single().Nome); // inalterada
    }

    [Fact]
    public async Task DeleteAsync_deve_remover_a_categoria()
    {
        using var db = TestDb.Create();
        var cat = new Categoria { UserId = UserA, Nome = "Mercado", Cor = "#1", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(cat);
        await db.SaveChangesAsync();

        await ServiceFor(db, UserA).DeleteAsync(cat.Id);

        Assert.Empty(db.Categorias);
    }

    [Fact]
    public async Task DeleteAsync_de_categoria_inexistente_deve_lancar_NotFound()
    {
        using var db = TestDb.Create();
        await Assert.ThrowsAsync<NotFoundException>(() => ServiceFor(db, UserA).DeleteAsync(Guid.NewGuid()));
    }

    [Fact]
    public async Task GetAsync_deve_retornar_a_categoria_do_usuario()
    {
        using var db = TestDb.Create();
        var cat = new Categoria { UserId = UserA, Nome = "Lazer", Cor = "#1", Icon = "ticket", Tipo = TipoCategoria.Despesa };
        db.Categorias.Add(cat);
        await db.SaveChangesAsync();

        var achada = await ServiceFor(db, UserA).GetAsync(cat.Id);

        Assert.Equal("Lazer", achada.Nome);
    }

    [Fact]
    public async Task SeedDefaultsAsync_deve_criar_as_padrao_e_ser_idempotente()
    {
        using var db = TestDb.Create();
        var service = ServiceFor(db, UserA);

        var primeira = await service.SeedDefaultsAsync();
        Assert.NotEmpty(primeira);
        var qtd = db.Categorias.Count();

        var segunda = await service.SeedDefaultsAsync(); // não duplica

        Assert.Equal(qtd, db.Categorias.Count());
        Assert.Equal(primeira.Count, segunda.Count);
    }
}
