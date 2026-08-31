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

/// <summary>
/// Payload de criação. Em records posicionais, os atributos de validação vão no
/// PARÂMETRO do construtor (sem o alvo [property:]) — senão o ASP.NET lança
/// InvalidOperationException por ignorar a validação. Validado pelo [ApiController].
/// </summary>
public record CreateCategoriaRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MaxLength(60)]
    string Nome,
    [Required]
    [MaxLength(32)]
    string Cor,
    [Required]
    [MaxLength(40)]
    string Icon,
    [MaxLength(280)]
    string? Descricao,
    [EnumDataType(typeof(TipoCategoria))]
    TipoCategoria Tipo);

/// <summary>Payload de atualização.</summary>
public record UpdateCategoriaRequest(
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MaxLength(60)]
    string Nome,
    [Required]
    [MaxLength(32)]
    string Cor,
    [Required]
    [MaxLength(40)]
    string Icon,
    [MaxLength(280)]
    string? Descricao);
