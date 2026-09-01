namespace Koin.Api.Domain.Entities;

/// <summary>Meta financeira (objetivo, valor e prazo) com aportes vinculados.</summary>
public class Meta : BaseEntity
{
    public string Objetivo { get; set; } = string.Empty;
    public string Cor { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public decimal ValorTotal { get; set; }
    public DateOnly DataLimite { get; set; }

    public List<Aporte> Aportes { get; set; } = new();
}

/// <summary>Aporte (depósito) vinculado a uma meta.</summary>
public class Aporte : BaseEntity
{
    public Guid MetaId { get; set; }
    public Meta? Meta { get; set; }
    public DateOnly Data { get; set; }
    public decimal Valor { get; set; }
}
