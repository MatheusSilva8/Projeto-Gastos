import { apiClient } from "./client";
import type { NovaTransacao, Transacao } from "../types";

/** Busca todas as transações cadastradas (mais recentes primeiro). */
export async function listarTransacoes(): Promise<Transacao[]> {
  const resposta = await apiClient.get<Transacao[]>("/transacoes");
  return resposta.data;
}

/**
 * Cria uma nova transação.
 * O backend valida se a pessoa existe e se, sendo menor de idade,
 * apenas despesas estão sendo cadastradas.
 */
export async function criarTransacao(dados: NovaTransacao): Promise<Transacao> {
  const resposta = await apiClient.post<Transacao>("/transacoes", dados);
  return resposta.data;
}
