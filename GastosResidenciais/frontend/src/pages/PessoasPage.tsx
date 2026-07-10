import { FormEvent, useEffect, useState } from "react";
import { criarPessoa, deletarPessoa, listarPessoas } from "../api/pessoas";
import { extrairMensagemDeErro } from "../api/client";
import type { Pessoa } from "../types";

/**
 * Página de gerenciamento de pessoas: formulário de criação, listagem
 * e ação de deleção. Ao deletar uma pessoa, o backend apaga em cascata
 * todas as transações associadas a ela.
 */
export default function PessoasPage() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");

  async function carregarPessoas() {
    setCarregando(true);
    try {
      const dados = await listarPessoas();
      setPessoas(dados);
      setErro(null);
    } catch (e) {
      setErro(extrairMensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPessoas();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!nome.trim() || idade === "") {
      setErro("Preencha o nome e a idade antes de cadastrar.");
      return;
    }

    setEnviando(true);
    try {
      await criarPessoa({ nome: nome.trim(), idade: Number(idade) });
      setNome("");
      setIdade("");
      await carregarPessoas();
    } catch (e) {
      setErro(extrairMensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  async function handleDeletar(pessoa: Pessoa) {
    const confirmar = window.confirm(
      `Apagar ${pessoa.nome}? Todas as transações dessa pessoa também serão apagadas.`
    );
    if (!confirmar) return;

    try {
      await deletarPessoa(pessoa.id);
      await carregarPessoas();
    } catch (e) {
      setErro(extrairMensagemDeErro(e));
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Pessoas</h1>
        <p>Cadastre os moradores da casa. Menores de 18 anos só poderão registrar despesas.</p>
      </header>

      <section className="card">
        <h2>Nova pessoa</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="nome">Nome</label>
              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Maria Silva"
              />
            </div>

            <div className="field">
              <label htmlFor="idade">Idade</label>
              <input
                id="idade"
                type="number"
                min={0}
                max={150}
                value={idade}
                onChange={(e) => setIdade(e.target.value)}
                placeholder="Ex: 32"
                style={{ minWidth: 100 }}
              />
            </div>

            <button className="btn" type="submit" disabled={enviando}>
              {enviando ? "Cadastrando..." : "Cadastrar pessoa"}
            </button>
          </div>
        </form>
        {erro && <p className="alert alert-error" style={{ marginTop: 14 }}>{erro}</p>}
      </section>

      <section className="card">
        <h2>Pessoas cadastradas</h2>
        {carregando ? (
          <p className="empty-state">Carregando...</p>
        ) : pessoas.length === 0 ? (
          <p className="empty-state">Nenhuma pessoa cadastrada ainda.</p>
        ) : (
          <div>
            {pessoas.map((pessoa) => (
              <div className="pessoa-row" key={pessoa.id}>
                <div className="info">
                  <span className="nome">{pessoa.nome}</span>
                  <span className="pill-idade">
                    {pessoa.idade} anos{pessoa.idade < 18 ? " · menor de idade" : ""}
                  </span>
                </div>
                <button className="btn btn-ghost" onClick={() => handleDeletar(pessoa)}>
                  Apagar
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
