import { apiClient } from "./client";
import type { NovaPessoa, Pessoa } from "../types";

/** Busca todas as pessoas cadastradas. */
export async function listarPessoas(): Promise<Pessoa[]> {
  const resposta = await apiClient.get<Pessoa[]>("/pessoas");
  return resposta.data;
}

/** Cria uma nova pessoa. */
export async function criarPessoa(dados: NovaPessoa): Promise<Pessoa> {
  const resposta = await apiClient.post<Pessoa>("/pessoas", dados);
  return resposta.data;
}

/**
 * Deleta uma pessoa pelo id.
 * O backend cuida de apagar em cascata todas as transações dessa pessoa.
 */
export async function deletarPessoa(id: number): Promise<void> {
  await apiClient.delete(`/pessoas/${id}`);
}
