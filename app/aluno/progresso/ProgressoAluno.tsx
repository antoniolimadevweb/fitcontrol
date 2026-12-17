"use client";

import { useEffect, useState, type FormEvent } from "react";
import { criarClienteNavegador } from "../../lib/supabase";
import { dataBR, fmt, hoje, paraNumero } from "../../lib/alunos";
import Grafico, { type Ponto } from "../Grafico";
import type { DadosAluno } from "../useAluno";

type Entrada = { id: string; data: string; kg: number; origem: "personal" | "aluno" };

export default function ProgressoAluno({ dados, alunoId }: { dados: DadosAluno; alunoId: string }) {
  const [data, setData] = useState("");
  const [peso, setPeso] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [confirma, setConfirma] = useState("");
  const [exercicio, setExercicio] = useState("");

  useEffect(() => {
    setData(hoje());
  }, []);

  async function salvarPeso(e: FormEvent) {
    e.preventDefault();
    setErro("");
    const v = paraNumero(peso);
    if (v === null || Number.isNaN(v) || v <= 0 || v > 500) return setErro("Informe o peso em kg, por exemplo 68,5.");
    setSalvando(true);
    const { error } = await criarClienteNavegador()
      .from("student_weights")
      .insert({ student_id: alunoId, data: data || hoje(), peso_kg: v });
    setSalvando(false);
    if (error) return setErro("Não foi possível salvar. Tente novamente.");
    setPeso("");
    await dados.recarregar();
  }

  async function remover(id: string) {
    if (confirma !== id) return setConfirma(id);
    const { error } = await criarClienteNavegador().from("student_weights").delete().eq("id", id);
    setConfirma("");
    if (!error) await dados.recarregar();
  }

  // ---- peso corporal: avaliações do personal + registros do aluno ----
  const entradas: Entrada[] = [
    ...dados.avaliacoes.filter((a) => a.peso_kg != null).map((a) => ({ id: a.id, data: a.data, kg: Number(a.peso_kg), origem: "personal" as const })),
    ...dados.pesos.map((p) => ({ id: p.id, data: p.data, kg: Number(p.peso_kg), origem: "aluno" as const })),
  ].sort((x, y) => x.data.localeCompare(y.data));
  const pontosPeso: Ponto[] = entradas.slice(-8).map((x) => ({ rotulo: dataBR(x.data).slice(0, 5), valor: x.kg }));
  const difPeso = entradas.length >= 2 ? entradas[entradas.length - 1].kg - entradas[0].kg : 0;
  const sinalPeso = difPeso > 0 ? "+" : difPeso < 0 ? "−" : "";

  // ---- cargas por exercício ----
  const nomes = Array.from(new Set(dados.registros.flatMap((r) => (r.cargas ?? []).map((c) => c.nome)))).sort();
  const selecionado = nomes.includes(exercicio) ? exercicio : nomes[0] ?? "";
  const cargas = [...dados.registros]
    .reverse()
    .flatMap((r) => (r.cargas ?? []).filter((c) => c.nome === selecionado).map((c) => ({ data: r.data, kg: c.kg })));
  const pontosCarga: Ponto[] = cargas.slice(-8).map((c) => ({ rotulo: dataBR(c.data).slice(0, 5), valor: c.kg }));
  const difCarga = cargas.length >= 2 ? cargas[cargas.length - 1].kg - cargas[0].kg : 0;
  const sinalCarga = difCarga > 0 ? "+" : difCarga < 0 ? "−" : "";

  return (
    <>
      <h1>Progresso</h1>
      <p className="sub">Seu peso corporal e as cargas que você usa nos exercícios.</p>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2>Meu peso</h2>
        <p className="sub">
          {entradas.length >= 2
            ? `${sinalPeso}${fmt(Math.abs(difPeso))} kg desde o primeiro registro`
            : "Registre seu peso para acompanhar a evolução."}
        </p>
        <form onSubmit={salvarPeso} className="fase">
          <div className="formgrid">
            <label className="f">Peso (kg)
              <input className="in" inputMode="decimal" placeholder="68,5" value={peso} onChange={(e) => setPeso(e.target.value)} required />
            </label>
            <label className="f">Data
              <input className="in" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
            </label>
          </div>
          {erro && <p className="msg erro" role="alert">{erro}</p>}
          <div><button className="btn" type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar peso"}</button></div>
        </form>
        {pontosPeso.length >= 2 && <Grafico pontos={pontosPeso} rotulo="Peso" unidade="kg" />}
        {entradas.length > 0 && (
          <ul className="list" style={{ marginTop: 8 }}>
            {[...entradas].reverse().slice(0, 10).map((x) => (
              <li key={`${x.origem}-${x.id}`}>
                <div className="who">
                  <b>{fmt(x.kg)} kg</b>
                  <small style={{ color: "var(--muted)" }}>{x.origem === "personal" ? "Avaliação do personal" : "Registrado por você"}</small>
                </div>
                <span className="date">{dataBR(x.data)}</span>
                {x.origem === "aluno" && (
                  <button className="ghost" type="button" onClick={() => remover(x.id)}>
                    {confirma === x.id ? "Confirmar" : "Remover"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Evolução das cargas</h2>
        {nomes.length === 0 ? (
          <p className="empty">Informe a carga usada em cada exercício durante o treino e a evolução aparece aqui.</p>
        ) : (
          <>
            <p className="sub">
              {cargas.length >= 2
                ? `${sinalCarga}${fmt(Math.abs(difCarga))} kg desde a primeira vez`
                : "Registre este exercício mais uma vez para ver o gráfico."}
            </p>
            <label className="f">Exercício
              <select className="in" value={selecionado} onChange={(e) => setExercicio(e.target.value)}>
                {nomes.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            {pontosCarga.length >= 2 && <Grafico pontos={pontosCarga} rotulo={selecionado} unidade="kg" />}
            <ul className="list" style={{ marginTop: 8 }}>
              {[...cargas].reverse().slice(0, 10).map((c, i) => (
                <li key={`${c.data}-${i}`}>
                  <div className="who"><b>{fmt(c.kg)} kg</b></div>
                  <span className="date">{dataBR(c.data)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
