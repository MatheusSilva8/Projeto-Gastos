namespace GastosResidenciais.Api.Models;

/// <summary>
/// Define os dois tipos possíveis de transação financeira do sistema.
/// </summary>
public enum TipoTransacao
{
    /// <summary>Dinheiro que entra (salário, presente, venda, etc.).</summary>
    Receita = 0,

    /// <summary>Dinheiro que sai (conta, compra, serviço, etc.).</summary>
    Despesa = 1
}
