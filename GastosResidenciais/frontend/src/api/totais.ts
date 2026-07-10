import { apiClient } from "./client";
import type { ConsultaTotais } from "../types";

/** Busca os totais (receitas, despesas, saldo) por pessoa e o total geral. */
export async function consultarTotais(): Promise<ConsultaTotais> {
  const resposta = await apiClient.get<ConsultaTotais>("/totais");
  return resposta.data;
}
