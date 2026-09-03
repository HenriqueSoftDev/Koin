using System.ComponentModel.DataAnnotations;
using Koin.Api.Common;
using Koin.Api.Common.Exceptions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;

namespace Koin.Api.Tests.Common;

public class GlobalExceptionHandlerTests
{
    private static async Task<int> HandleAsync(Exception ex)
    {
        var handler = new GlobalExceptionHandler(NullLogger<GlobalExceptionHandler>.Instance);
        var ctx = new DefaultHttpContext();
        ctx.Response.Body = new MemoryStream();

        var tratou = await handler.TryHandleAsync(ctx, ex, CancellationToken.None);

        Assert.True(tratou);
        return ctx.Response.StatusCode;
    }

    [Fact]
    public async Task NotFound_deve_virar_404() =>
        Assert.Equal(StatusCodes.Status404NotFound, await HandleAsync(new NotFoundException("Conta", Guid.NewGuid())));

    [Fact]
    public async Task Validation_deve_virar_400() =>
        Assert.Equal(StatusCodes.Status400BadRequest, await HandleAsync(new ValidationException("valor inválido")));

    [Fact]
    public async Task Excecao_generica_deve_virar_500() =>
        Assert.Equal(StatusCodes.Status500InternalServerError, await HandleAsync(new InvalidOperationException("boom")));
}
