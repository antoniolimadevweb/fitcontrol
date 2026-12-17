"use client";

import { useState } from "react";
import Shell from "../Shell";
import Grafico, { type Ponto } from "../Grafico";
import { useAluno, type DadosAluno } from "../useAluno";
import { dataBR, fmt } from "../../lib/alunos";

const METRICAS = {
  peso: { rotulo: "Peso", unidade: "kg", campo: "peso_kg" },
  gordura: { rotulo: "Gordura corporal", unidade: "%", campo: "gordura_pct" },
  massa: { rotulo: "Massa muscular", unidade: "kg", campo: "massa_muscular_kg" },
} as const;
type Metrica = keyof typeof METRICAS;

function Avaliacoes({ dados }: { dados: DadosAluno }) {
  const [metrica, setMetrica] = useState<Metrica>("peso");
  const { rotulo, unidade, campo } = METRICAS[metrica];
  const todos: Ponto[] = dados.avaliacoes
    .filter((a) => a[campo] != null)
    .map((a) => ({ rotulo: dataBR(a.data).slice(0, 5), valor: Number(a[campo]) }));
  const pontos = todos.slice(-8);
  const variacao = todos.length >= 2 ? todos[todos.length - 1].valor - todos[0].valor : 0;
  const sinal = variacao > 0 ? "+" : variacao < 0 ? "−" : "";

  return (
    <>
      <h1>Avaliações</h1>
      <p className="sub">Medidas registradas pelo seu personal.</p>
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="head">
          <p className="sub" style={{ margin: 0 }}>
            {todos.length >= 2
              ? `${rotulo}: ${sinal}${fmt(Math.abs(variacao))} ${unidade} desde a primeira avaliação`
              : "O gráfico aparece depois de duas avaliações."}
          </p>
          <div className="tabs" role="group" aria-label="Escolher indicador" style={{ marginBottom: 0 }}>
            {(Object.keys(METRICAS) as Metrica[]).map((k) => (
              <button key={k} type="button" className="tab" aria-pressed={metrica === k} onClick={() => setMetrica(k)}>
                {METRICAS[k].rotulo}
              </button>
            ))}
          </div>
        </div>
        {pontos.length >= 2 && <Grafico pontos={pontos} rotulo={rotulo} unidade={unidade} />}
      </section>

      <section className="card">
        <h2>Histórico</h2>
        {dados.avaliacoes.length === 0 ? (
          <p className="empty">Seu personal ainda não registrou avaliações.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="tbl">
              <thead><tr><th>Data</th><th>Peso</th><th>Gordura</th><th>Massa muscular</th></tr></thead>
              <tbody>
                {[...dados.avaliacoes].reverse().map((a) => (
                  <tr key={a.id}>
                    <td>{dataBR(a.data)}</td>
                    <td>{a.peso_kg == null ? "—" : `${fmt(a.peso_kg)} kg`}</td>
                    <td>{a.gordura_pct == null ? "—" : `${fmt(a.gordura_pct)}%`}</td>
                    <td>{a.massa_muscular_kg == null ? "—" : `${fmt(a.massa_muscular_kg)} kg`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

export default function PaginaAvaliacoes() {
  const d = useAluno();
  return <Shell dados={d}>{d.aluno && <Avaliacoes dados={d} />}</Shell>;
}
