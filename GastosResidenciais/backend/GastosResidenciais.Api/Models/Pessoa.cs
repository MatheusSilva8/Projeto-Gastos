namespace GastosResidenciais.Api.Models;

/// <summary>
/// Representa uma pessoa cadastrada no sistema de controle de gastos residenciais.
/// Cada pessoa pode possuir várias transações (receitas e/ou despesas) associadas a ela.
/// </summary>
public class Pessoa
{
    /// <summary>
    /// Identificador único da pessoa.
    /// É gerado automaticamente pelo banco de dados (auto-incremento),
    /// portanto nunca deve ser informado manualmente na criação.
    /// </summary>
    public int Id { get; set; }

    /// <summary>
    /// Nome completo da pessoa. Campo obrigatório.
    /// </summary>
    public string Nome { get; set; } = string.Empty;

    /// <summary>
    /// Idade da pessoa. Usada, entre outras coisas, para aplicar a regra de
    /// negócio que restringe menores de 18 anos a cadastrarem apenas despesas.
    /// </summary>
    public int Idade { get; set; }

    /// <summary>
    /// Lista de transações (receitas/despesas) pertencentes a esta pessoa.
    /// Configurada no <see cref="Data.AppDbContext"/> com "cascade delete":
    /// ao apagar a pessoa, todas as suas transações são apagadas automaticamente.
    /// </summary>
    public List<Transacao> Transacoes { get; set; } = new();

    /// <summary>
    /// Propriedade de conveniência (não mapeada no banco) que indica se a
    /// pessoa é menor de idade, usada para simplificar as validações de negócio.
    /// </summary>
    public bool EhMenorDeIdade => Idade < 18;
}
