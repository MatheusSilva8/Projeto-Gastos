using GastosResidenciais.Api.Data;
using GastosResidenciais.Api.DTOs;
using GastosResidenciais.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GastosResidenciais.Api.Controllers;

/// <summary>
/// Endpoint de consulta de totais: para cada pessoa cadastrada, mostra o
/// total de receitas, total de despesas e o saldo; ao final, mostra também
/// o total geral consolidado de todas as pessoas.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TotaisController : ControllerBase
{
    private readonly AppDbContext _context;

    public TotaisController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Retorna os totais (receitas, despesas, saldo) de cada pessoa cadastrada,
    /// mesmo daquelas que ainda não possuem nenhuma transação (totais em zero),
    /// além do total geral somando todas as pessoas.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ConsultaTotaisDto>> ConsultarTotais()
    {
        // Carregamos todas as pessoas junto com suas transações para calcular
        // os agregados em memória. Para o volume de dados de um controle de
        // gastos residenciais isso é perfeitamente adequado; em um cenário com
        // milhões de registros, essa agregação seria feita diretamente no banco.
        var pessoas = await _context.Pessoas
            .Include(p => p.Transacoes)
            .OrderBy(p => p.Nome)
            .ToListAsync();

        var totaisPorPessoa = pessoas.Select(pessoa => new TotalPorPessoaDto
        {
            PessoaId = pessoa.Id,
            PessoaNome = pessoa.Nome,
            TotalReceitas = pessoa.Transacoes
                .Where(t => t.Tipo == TipoTransacao.Receita)
                .Sum(t => t.Valor),
            TotalDespesas = pessoa.Transacoes
                .Where(t => t.Tipo == TipoTransacao.Despesa)
                .Sum(t => t.Valor)
        }).ToList();

        var resultado = new ConsultaTotaisDto
        {
            Pessoas = totaisPorPessoa,
            TotalGeralReceitas = totaisPorPessoa.Sum(p => p.TotalReceitas),
            TotalGeralDespesas = totaisPorPessoa.Sum(p => p.TotalDespesas)
        };

        return Ok(resultado);
    }
}
