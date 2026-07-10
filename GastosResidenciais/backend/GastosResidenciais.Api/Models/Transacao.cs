namespace GastosResidenciais.Api.Models;

/// <summary>
/// Representa uma transação financeira (receita ou despesa) associada a uma pessoa.
/// </summary>
public class Transacao
{
    /// <summary>
    /// Identificador único da transação.
    /// Gerado automaticamente pelo banco de dados (auto-incremento).
    /// </summary>
    public int Id { get; set; }

    /// <summary>
    /// Descrição da transação (ex: "Conta de luz", "Salário de junho").
    /// </summary>
    public string Descricao { get; set; } = string.Empty;

    /// <summary>
    /// Valor monetário da transação. Sempre armazenado como um número positivo;
    /// o sinal (entrada/saída) é definido pela propriedade <see cref="Tipo"/>.
    /// </summary>
    public decimal Valor { get; set; }

    /// <summary>
    /// Indica se a transação é uma <see cref="TipoTransacao.Receita"/> ou uma
    /// <see cref="TipoTransacao.Despesa"/>.
    /// </summary>
    public TipoTransacao Tipo { get; set; }

    /// <summary>
    /// Chave estrangeira para a pessoa dona da transação.
    /// Deve corresponder a um <see cref="Pessoa.Id"/> já existente no cadastro de pessoas.
    /// </summary>
    public int PessoaId { get; set; }

    /// <summary>
    /// Propriedade de navegação do Entity Framework para a pessoa relacionada.
    /// Não é obrigatória no corpo das requisições (é preenchida automaticamente
    /// pelo EF Core a partir do <see cref="PessoaId"/>).
    /// </summary>
    public Pessoa? Pessoa { get; set; }
}
