using System.ComponentModel.DataAnnotations;
using Koin.Api.Domain.Enums;

namespace Koin.Api.Features.Categorias;

/// <summary>Resposta pública de uma categoria (sem expor a entidade/UserId).</summary>
public record CategoriaResponse(
    Guid Id,
    string Nome,
    string Cor,
    string Icon,
    string? Descricao,
    TipoCategoria Tipo);

/// <summary>Payload de criação. Validado automaticamente pelo [ApiController].</summary>
public record CreateCategoriaRequest(
    [property: Required(ErrorMessage = "O nome é obrigatório.")]
    [property: MaxLength(60)]
    string Nome,
    [property: Required]
    [property: MaxLength(32)]
    string Cor,
    [property: Required]
    [property: MaxLength(40)]
    string Icon,
    [property: MaxLength(280)]
    string? Descricao,
    [property: EnumDataType(typeof(TipoCategoria))]
    TipoCategoria Tipo);

/// <summary>Payload de atualização.</summary>
public record UpdateCategoriaRequest(
    [property: Required(ErrorMessage = "O nome é obrigatório.")]
    [property: MaxLength(60)]
    string Nome,
    [property: Required]
    [property: MaxLength(32)]
    string Cor,
    [property: Required]
    [property: MaxLength(40)]
    string Icon,
    [property: MaxLength(280)]
    string? Descricao);
