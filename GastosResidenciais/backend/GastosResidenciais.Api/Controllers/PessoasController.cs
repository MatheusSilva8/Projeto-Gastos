using GastosResidenciais.Api.Data;
using GastosResidenciais.Api.DTOs;
using GastosResidenciais.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GastosResidenciais.Api.Controllers;

/// <summary>
/// Endpoints de gerenciamento de pessoas: criação, listagem e deleção.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PessoasController : ControllerBase
{
    private readonly AppDbContext _context;

    public PessoasController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as pessoas cadastradas, ordenadas por nome.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PessoaDto>>> Listar()
    {
        var pessoas = await _context.Pessoas
            .OrderBy(p => p.Nome)
            .Select(p => new PessoaDto
            {
                Id = p.Id,
                Nome = p.Nome,
                Idade = p.Idade
            })
            .ToListAsync();

        return Ok(pessoas);
    }

    /// <summary>
    /// Busca uma única pessoa pelo Id. Usado internamente pelo front-end
    /// (por exemplo, para confirmar dados antes de deletar).
    /// </summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<PessoaDto>> BuscarPorId(int id)
    {
        var pessoa = await _context.Pessoas.FindAsync(id);
        if (pessoa is null)
            return NotFound(new { mensagem = $"Pessoa com Id {id} não encontrada." });

        return Ok(new PessoaDto { Id = pessoa.Id, Nome = pessoa.Nome, Idade = pessoa.Idade });
    }

    /// <summary>
    /// Cria uma nova pessoa. O Id é gerado automaticamente pelo banco de dados.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<PessoaDto>> Criar([FromBody] CriarPessoaDto dto)
    {
        // As validações de [Required]/[Range] definidas no DTO já são checadas
        // automaticamente pelo model binding do ASP.NET Core antes de chegar aqui,
        // mas revalidamos ModelState explicitamente por clareza e segurança.
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var pessoa = new Pessoa
        {
            Nome = dto.Nome.Trim(),
            Idade = dto.Idade
        };

        _context.Pessoas.Add(pessoa);
        await _context.SaveChangesAsync();

        var resultado = new PessoaDto { Id = pessoa.Id, Nome = pessoa.Nome, Idade = pessoa.Idade };

        return CreatedAtAction(nameof(BuscarPorId), new { id = pessoa.Id }, resultado);
    }

    /// <summary>
    /// Deleta uma pessoa pelo Id.
    /// Regra de negócio: ao deletar a pessoa, todas as transações associadas
    /// a ela são automaticamente apagadas em cascata (configurado via
    /// DeleteBehavior.Cascade no AppDbContext), sem precisar de código extra aqui.
    /// </summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Deletar(int id)
    {
        var pessoa = await _context.Pessoas.FindAsync(id);
        if (pessoa is null)
            return NotFound(new { mensagem = $"Pessoa com Id {id} não encontrada." });

        _context.Pessoas.Remove(pessoa);
        // O SaveChangesAsync dispara o delete em cascata das transações
        // vinculadas a essa pessoa, garantido pela configuração do EF Core.
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
