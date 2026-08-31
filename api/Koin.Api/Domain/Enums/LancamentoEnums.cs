namespace Koin.Api.Domain.Enums;

public enum TipoLancamento
{
    Entrada = 0,
    Saida = 1,
}

/// <summary>Classificação da saída (só se aplica a Tipo = Saida).</summary>
public enum ClasseSaida
{
    Fixo = 0,
    Variavel = 1,
    Cartao = 2,
}

public enum FormaPagamento
{
    Pix = 0,
    Debito = 1,
    Dinheiro = 2,
    Cartao = 3,
}
