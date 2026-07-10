using GastosResidenciais.Api.Data;
using GastosResidenciais.Api.DTOs;
using GastosResidenciais.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GastosResidenciais.Api.Controllers;

/// <summary>
/// Endpoints de gerenciamento de transações financeiras: criação e listagem.
/// Conforme especificação, não há edição nem deleção de transações.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TransacoesController : ControllerBase
{
    private readonly AppDbContext _context;

    public TransacoesController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as transações cadastradas, das mais recentes para as mais antigas,
    /// incluindo o nome da pessoa dona de cada uma.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransacaoDto>>> Listar()
    {
        var transacoes = await _context.Transacoes
            .Include(t => t.Pessoa)
            .OrderByDescending(t => t.Id)
            .Select(t => new TransacaoDto
            {
                Id = t.Id,
                Descricao = t.Descricao,
                Valor = t.Valor,
                Tipo = t.Tipo,
                PessoaId = t.PessoaId,
                PessoaNome = t.Pessoa!.Nome
            })
            .ToListAsync();

        return Ok(transacoes);
    }

    /// <summary>
    /// Cria uma nova transação.
    ///
    /// Regras de negócio aplicadas, nesta ordem:
    /// 1. A pessoa informada (PessoaId) precisa existir no cadastro de pessoas.
    /// 2. Se a pessoa for menor de idade (idade &lt; 18), só é permitido
    ///    cadastrar transações do tipo Despesa — tentativas de cadastrar
    ///    Receita para um menor são rejeitadas com 400 Bad Request.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<TransacaoDto>> Criar([FromBody] CriarTransacaoDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        // Regra 1: a pessoa referenciada precisa existir.
        var pessoa = await _context.Pessoas.FindAsync(dto.PessoaId);
        if (pessoa is null)
        {
            return BadRequest(new
            {
                mensagem = $"Não existe pessoa cadastrada com o Id {dto.PessoaId}."
            });
        }

        // Regra 2: menores de 18 anos só podem ter despesas cadastradas.
        if (pessoa.EhMenorDeIdade && dto.Tipo == TipoTransacao.Receita)
        {
            return BadRequest(new
            {
                mensagem = $"{pessoa.Nome} é menor de idade ({pessoa.Idade} anos) e, " +
                            "portanto, só pode ter transações do tipo Despesa cadastradas."
            });
        }

        var transacao = new Transacao
        {
            Descricao = dto.Descricao.Trim(),
            Valor = dto.Valor,
            Tipo = dto.Tipo,
            PessoaId = dto.PessoaId
        };

        _context.Transacoes.Add(transacao);
        await _context.SaveChangesAsync();

        var resultado = new TransacaoDto
        {
            Id = transacao.Id,
            Descricao = transacao.Descricao,
            Valor = transacao.Valor,
            Tipo = transacao.Tipo,
            PessoaId = transacao.PessoaId,
            PessoaNome = pessoa.Nome
        };

        return CreatedAtAction(nameof(Listar), resultado);
    }
}
