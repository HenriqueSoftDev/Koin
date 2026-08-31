namespace Koin.Api.Domain.Entities;

/// <summary>
/// Base para toda entidade persistida. Guarda a identidade, o dono (UserId, o
/// `sub` do JWT do Supabase) e carimbos de tempo. O escopo por UserId é o que
/// garante o isolamento entre usuários (multi-tenant).
/// </summary>
public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>Dono do registro — nunca vem do cliente, sempre do token.</summary>
    public string UserId { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
