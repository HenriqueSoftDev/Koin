namespace Koin.Api.Common;

/// <summary>Abstração do usuário autenticado, resolvido a partir do JWT.</summary>
public interface ICurrentUser
{
    /// <summary>Id do usuário (claim `sub` do Supabase). Nunca nulo em rota autenticada.</summary>
    string Id { get; }
}
