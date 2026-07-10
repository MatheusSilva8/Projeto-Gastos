/**
 * Tipos TypeScript que espelham os DTOs expostos pela API .NET.
 * Mantê-los sincronizados com o backend evita erros de integração.
 */

/** Uma pessoa cadastrada no sistema. */
export interface Pessoa {
  id: number;
  nome: string;
  idade: number;
}

/** Dados enviados ao criar uma nova pessoa (o id é gerado pelo backend). */
export interface NovaPessoa {
  nome: string;
  idade: number;
}

/**
 * Tipo de transação. Os valores numéricos (0 e 1) espelham o enum
 * TipoTransacao do backend em C# (Receita = 0, Despesa = 1).
 */
export enum TipoTransacao {
  Receita = 0,
  Despesa = 1
}

/** Uma transação financeira cadastrada. */
export interface Transacao {
  id: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  pessoaId: number;
  pessoaNome: string;
}

/** Dados enviados ao criar uma nova transação. */
export interface NovaTransacao {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  pessoaId: number;
}

/** Totais financeiros de uma única pessoa. */
export interface TotalPorPessoa {
  pessoaId: number;
  pessoaNome: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

/** Resposta completa da consulta de totais. */
export interface ConsultaTotais {
  pessoas: TotalPorPessoa[];
  totalGeralReceitas: number;
  totalGeralDespesas: number;
  saldoGeral: number;
}
