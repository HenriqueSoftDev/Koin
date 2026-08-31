namespace Koin.Api.Common.Exceptions;

/// <summary>
/// Recurso inexistente OU pertencente a outro usuário. Mapeada para 404 —
/// deliberadamente não distinguimos "não existe" de "não é seu", para não
/// vazar a existência de dados de terceiros.
/// </summary>
public class NotFoundException : Exception
{
    public NotFoundException(string recurso, object id)
        : base($"{recurso} '{id}' não encontrado.")
    {
    }
}
