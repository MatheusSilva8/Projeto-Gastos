using System.ComponentModel.DataAnnotations;
using GastosResidenciais.Api.Models;

namespace GastosResidenciais.Api.DTOs;

/// <summary>
/// Dados necessários para criar uma nova transação.
/// </summary>
public class CriarTransacaoDto
{
    /// <summary>Descrição da transação. Obrigatória.</summary>
    [Required(ErrorMessage = "A descrição é obrigatória.")]
    [MinLength(1, ErrorMessage = "A descrição não pode ser vazia.")]
    public string Descricao { get; set; } = string.Empty;

    /// <summary>Valor da transação. Deve ser maior que zero.</summary>
    [Range(0.01, double.MaxValue, ErrorMessage = "O valor deve ser maior que zero.")]
    public decimal Valor { get; set; }

    /// <summary>Tipo da transação: Receita ou Despesa.</summary>
    public TipoTransacao Tipo { get; set; }

    /// <summary>Identificador da pessoa dona da transação. Deve existir no cadastro de pessoas.</summary>
    public int PessoaId { get; set; }
}

/// <summary>
/// Representação de uma transação retornada pela API (inclui o Id gerado
/// e o nome da pessoa, para facilitar a exibição no front-end).
/// </summary>
public class TransacaoDto
{
    public int Id { get; set; }
    public string Descricao { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public TipoTransacao Tipo { get; set; }
    public int PessoaId { get; set; }
    public string PessoaNome { get; set; } = string.Empty;
}
