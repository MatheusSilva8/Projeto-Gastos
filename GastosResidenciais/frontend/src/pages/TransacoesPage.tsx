import { FormEvent, useEffect, useMemo, useState } from "react";
import { criarTransacao, listarTransacoes } from "../api/transacoes";
import { listarPessoas } from "../api/pessoas";
import { extrairMensagemDeErro } from "../api/client";
import { TipoTransacao, type Pessoa, type Transacao } from "../types";

/**
 * Página de gerenciamento de transações: formulário de criação e listagem.
 * Não há edição nem deleção, conforme especificação do sistema.
 */
export default function TransacoesPage() {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<TipoTransacao>(TipoTransacao.Despesa);
  const [pessoaId, setPessoaId] = useState<string>("");

  // Pessoa selecionada no FILTRO da listagem (diferente da pessoa do formulário
  // acima). "" significa "mostrar transações de todas as pessoas".
  const [filtroPessoaId, setFiltroPessoaId] = useState<string>("");

  async function carregarDados() {
    setCarregando(true);
    try {
      const [listaTransacoes, listaPessoas] = await Promise.all([
        listarTransacoes(),
        listarPessoas()
      ]);
      setTransacoes(listaTransacoes);
      setPessoas(listaPessoas);
      setErro(null);
    } catch (e) {
      setErro(extrairMensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  // Pessoa atualmente selecionada no formulário — usada para mostrar o aviso
  // de restrição de menor de idade antes mesmo de tentar enviar o formulário.
  const pessoaSelecionada = useMemo(
    () => pessoas.find((p) => p.id === Number(pessoaId)),
    [pessoas, pessoaId]
  );
  const pessoaEhMenor = pessoaSelecionada ? pessoaSelecionada.idade < 18 : false;

  // Lista de transações exibida: se houver um filtro de pessoa selecionado,
  // mostra só as transações dela; senão, mostra todas (comportamento atual).
  // A ordem (mais recentes primeiro) já vem pronta da API, então filtrar
  // aqui não muda a ordem, só reduz quais itens aparecem.
  const transacoesFiltradas = useMemo(() => {
    if (filtroPessoaId === "") return transacoes;
    return transacoes.filter((t) => t.pessoaId === Number(filtroPessoaId));
  }, [transacoes, filtroPessoaId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!descricao.trim() || valor === "" || pessoaId === "") {
      setErro("Preencha descrição, valor e pessoa antes de cadastrar.");
      return;
    }

    setEnviando(true);
    try {
      await criarTransacao({
        descricao: descricao.trim(),
        valor: Number(valor),
        tipo,
        pessoaId: Number(pessoaId)
      });
      setDescricao("");
      setValor("");
      await carregarDados();
    } catch (e) {
      setErro(extrairMensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Transações</h1>
        <p>Registre receitas e despesas. Pessoas menores de 18 anos só podem registrar despesas.</p>
      </header>

      <section className="card">
        <h2>Nova transação</h2>

        {pessoas.length === 0 && !carregando ? (
          <p className="hint warn">
            Cadastre ao menos uma pessoa na aba "Pessoas" antes de lançar uma transação.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="field" style={{ flex: "1 1 220px" }}>
                <label htmlFor="descricao">Descrição</label>
                <input
                  id="descricao"
                  type="text"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Ex: Conta de luz"
                />
              </div>

              <div className="field">
                <label htmlFor="valor">Valor (R$)</label>
                <input
                  id="valor"
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="0,00"
                  style={{ minWidth: 110 }}
                />
              </div>

              <div className="field">
                <label htmlFor="tipo">Tipo</label>
                <select
                  id="tipo"
                  value={tipo}
                  onChange={(e) => setTipo(Number(e.target.value) as TipoTransacao)}
                  disabled={pessoaEhMenor}
                >
                  <option value={TipoTransacao.Despesa}>Despesa</option>
                  <option value={TipoTransacao.Receita} disabled={pessoaEhMenor}>
                    Receita
                  </option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="pessoa">Pessoa</label>
                <select
                  id="pessoa"
                  value={pessoaId}
                  onChange={(e) => {
                    setPessoaId(e.target.value);
                    // Se a pessoa escolhida for menor de idade e o tipo atual
                    // for Receita, força de volta para Despesa automaticamente.
                    const p = pessoas.find((x) => x.id === Number(e.target.value));
                    if (p && p.idade < 18) setTipo(TipoTransacao.Despesa);
                  }}
                >
                  <option value="">Selecione...</option>
                  {pessoas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} ({p.idade} anos)
                    </option>
                  ))}
                </select>
              </div>

              <button className="btn" type="submit" disabled={enviando}>
                {enviando ? "Cadastrando..." : "Cadastrar transação"}
              </button>
            </div>

            {pessoaEhMenor && (
              <p className="hint warn">
                {pessoaSelecionada?.nome} é menor de idade — apenas despesas podem ser cadastradas.
              </p>
            )}
          </form>
        )}

        {erro && <p className="alert alert-error" style={{ marginTop: 14 }}>{erro}</p>}
      </section>

      <section className="card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
          }}
        >
          <h2 style={{ marginBottom: 0 }}>Transações cadastradas</h2>

          <div className="field" style={{ minWidth: 0 }}>
            <label htmlFor="filtro-pessoa">Filtrar por pessoa</label>
            <select
              id="filtro-pessoa"
              value={filtroPessoaId}
              onChange={(e) => setFiltroPessoaId(e.target.value)}
            >
              <option value="">Todas as pessoas</option>
              {pessoas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        {carregando ? (
          <p className="empty-state">Carregando...</p>
        ) : transacoesFiltradas.length === 0 ? (
          <p className="empty-state">
            {filtroPessoaId === ""
              ? "Nenhuma transação cadastrada ainda."
              : "Essa pessoa ainda não tem transações cadastradas."}
          </p>
        ) : (
          <div className="ledger">
            {transacoesFiltradas.map((t) => (
              <div className="ledger-row" key={t.id}>
                <span className="who">{t.pessoaNome}</span>
                <span className="desc">{t.descricao}</span>
                <span className="leader" />
                <span
                  className={`amount ${t.tipo === TipoTransacao.Receita ? "income" : "expense"}`}
                >
                  {t.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(
                    /^(R\$)\s*/,
                    ""
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
