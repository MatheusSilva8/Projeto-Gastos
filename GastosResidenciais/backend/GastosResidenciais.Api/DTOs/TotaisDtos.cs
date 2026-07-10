namespace GastosResidenciais.Api.DTOs;

/// <summary>
/// Totais financeiros (receitas, despesas e saldo) de uma única pessoa.
/// </summary>
public class TotalPorPessoaDto
{
    public int PessoaId { get; set; }
    public string PessoaNome { get; set; } = string.Empty;

    /// <summary>Soma de todas as transações do tipo Receita da pessoa.</summary>
    public decimal TotalReceitas { get; set; }

    /// <summary>Soma de todas as transações do tipo Despesa da pessoa.</summary>
    public decimal TotalDespesas { get; set; }

    /// <summary>Saldo = TotalReceitas - TotalDespesas.</summary>
    public decimal Saldo => TotalReceitas - TotalDespesas;
}

/// <summary>
/// Resposta completa da consulta de totais: os totais de cada pessoa
/// individualmente, mais o total geral consolidado de todas as pessoas.
/// </summary>
public class ConsultaTotaisDto
{
    /// <summary>Totais individuais, um item por pessoa cadastrada.</summary>
    public List<TotalPorPessoaDto> Pessoas { get; set; } = new();

    /// <summary>Soma das receitas de todas as pessoas.</summary>
    public decimal TotalGeralReceitas { get; set; }

    /// <summary>Soma das despesas de todas as pessoas.</summary>
    public decimal TotalGeralDespesas { get; set; }

    /// <summary>Saldo líquido geral = TotalGeralReceitas - TotalGeralDespesas.</summary>
    public decimal SaldoGeral => TotalGeralReceitas - TotalGeralDespesas;
}
