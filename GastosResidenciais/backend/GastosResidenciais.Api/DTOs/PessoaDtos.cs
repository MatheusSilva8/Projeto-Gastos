using System.ComponentModel.DataAnnotations;

namespace GastosResidenciais.Api.DTOs;

/// <summary>
/// Dados necessários para criar uma nova pessoa.
/// Não inclui o Id, pois ele é gerado automaticamente pelo banco.
/// </summary>
public class CriarPessoaDto
{
    /// <summary>Nome da pessoa. Obrigatório.</summary>
    [Required(ErrorMessage = "O nome é obrigatório.")]
    [MinLength(1, ErrorMessage = "O nome não pode ser vazio.")]
    public string Nome { get; set; } = string.Empty;

    /// <summary>Idade da pessoa. Deve ser um valor não-negativo.</summary>
    [Range(0, 150, ErrorMessage = "A idade deve estar entre 0 e 150.")]
    public int Idade { get; set; }
}

/// <summary>
/// Representação de uma pessoa retornada pela API (inclui o Id gerado).
/// </summary>
public class PessoaDto
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int Idade { get; set; }
}
