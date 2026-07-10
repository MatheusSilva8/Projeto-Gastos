import { useEffect, useMemo, useState } from "react";
import { Wallet, TrendingUp, TrendingDown, User } from "lucide-react";
import { consultarTotais } from "../api/totais";
import { extrairMensagemDeErro } from "../api/client";
import type { ConsultaTotais } from "../types";

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * Página "Geral": mostra os totais financeiros (receitas, despesas, saldo).
 *
 * Tem um filtro por pessoa:
 * - "Todas as pessoas" (padrão): o card de destaque mostra a soma de todo
 *   mundo, e abaixo aparece um card individual para cada pessoa.
 * - Uma pessoa específica: o card de destaque passa a mostrar só os
 *   valores dela (não a soma geral), e a listagem de cards some, já que
 *   ficaria redundante mostrar a mesma pessoa duas vezes.
 */
export default function TotaisPage() {
  const [dados, setDados] = useState<ConsultaTotais | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [filtroPessoaId, setFiltroPessoaId] = useState<string>("");

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      try {
        const resultado = await consultarTotais();
        setDados(resultado);
        setErro(null);
      } catch (e) {
        setErro(extrairMensagemDeErro(e));
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  // Pessoa selecionada no filtro (undefined quando o filtro é "Todas as pessoas").
  const pessoaFiltrada = useMemo(() => {
    if (!dados || filtroPessoaId === "") return undefined;
    return dados.pessoas.find((p) => p.pessoaId === Number(filtroPessoaId));
  }, [dados, filtroPessoaId]);

  // Valores exibidos no card de destaque: da pessoa filtrada, ou o total
  // geral somando todas as pessoas, dependendo do filtro escolhido.
  const heroReceitas = pessoaFiltrada ? pessoaFiltrada.totalReceitas : dados?.totalGeralReceitas ?? 0;
  const heroDespesas = pessoaFiltrada ? pessoaFiltrada.totalDespesas : dados?.totalGeralDespesas ?? 0;
  const heroSaldo = pessoaFiltrada ? pessoaFiltrada.saldo : dados?.saldoGeral ?? 0;
  const heroLabel = pessoaFiltrada ? `Saldo de ${pessoaFiltrada.pessoaNome}` : "Saldo geral";

  return (
    <>
      <header className="page-header">
        <h1>Geral</h1>
        <p>Visão geral das finanças da casa: saldo, receitas e despesas de cada pessoa.</p>
      </header>

      {erro && <p className="alert alert-error">{erro}</p>}

      {carregando ? (
        <p className="empty-state">Carregando...</p>
      ) : !dados ? null : (
        <>
          {dados.pessoas.length > 0 && (
            <div className="field" style={{ marginBottom: 18 }}>
              <label htmlFor="filtro-pessoa-geral">Filtrar por pessoa</label>
              <select
                id="filtro-pessoa-geral"
                value={filtroPessoaId}
                onChange={(e) => setFiltroPessoaId(e.target.value)}
                style={{ minWidth: 220 }}
              >
                <option value="">Todas as pessoas</option>
                {dados.pessoas.map((p) => (
                  <option key={p.pessoaId} value={p.pessoaId}>
                    {p.pessoaNome}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Card de destaque: total geral OU total da pessoa filtrada */}
          <div className="summary-hero">
            <div>
              <div className="label">{heroLabel}</div>
              <div
                className="value"
                style={{ color: heroSaldo >= 0 ? "var(--color-income)" : "var(--color-expense)" }}
              >
                {formatarMoeda(heroSaldo)}
              </div>
            </div>
            <div className="side">
              <div className="item">
                <div className="label">Receitas</div>
                <div className="value" style={{ color: "var(--color-income)" }}>
                  {formatarMoeda(heroReceitas)}
                </div>
              </div>
              <div className="item">
                <div className="label">Despesas</div>
                <div className="value" style={{ color: "var(--color-expense)" }}>
                  {formatarMoeda(heroDespesas)}
                </div>
              </div>
            </div>
          </div>

          {/* A grade com um card por pessoa só faz sentido quando o filtro
              está em "Todas as pessoas" — com uma pessoa específica
              selecionada, o card de destaque acima já mostra tudo dela. */}
          {filtroPessoaId === "" &&
            (dados.pessoas.length === 0 ? (
              <div className="card">
                <p className="empty-state">Nenhuma pessoa cadastrada ainda.</p>
              </div>
            ) : (
              <div className="summary-grid">
                {dados.pessoas.map((p) => (
                  <div className="summary-card" key={p.pessoaId}>
                    <div className="top">
                      <span className="name">{p.pessoaNome}</span>
                      <span className="icon-wrap">
                        <User size={15} />
                      </span>
                    </div>

                    <div className="row">
                      <span className="k">
                        <TrendingUp size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                        Receitas
                      </span>
                      <span className="v" style={{ color: "var(--color-income)" }}>
                        {formatarMoeda(p.totalReceitas)}
                      </span>
                    </div>

                    <div className="row">
                      <span className="k">
                        <TrendingDown size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                        Despesas
                      </span>
                      <span className="v" style={{ color: "var(--color-expense)" }}>
                        {formatarMoeda(p.totalDespesas)}
                      </span>
                    </div>

                    <div
                      className="saldo"
                      style={{ color: p.saldo >= 0 ? "var(--color-income)" : "var(--color-expense)" }}
                    >
                      <Wallet size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
                      {formatarMoeda(p.saldo)}
                    </div>
                  </div>
                ))}
              </div>
            ))}
        </>
      )}
    </>
  );
}
