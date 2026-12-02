"use client";

import { useState } from "react";
import Sidebar from "../Sidebar";

type Campo = "s" | "r" | "c" | "d";
type Exercicio = { n: string; g: string; s: string; r: string; c: string; d: string };

const CATALOGO: [string, string][] = [
  ["Supino reto", "Peito"], ["Supino inclinado", "Peito"], ["Crucifixo", "Peito"],
  ["Tríceps na polia", "Braços"], ["Tríceps testa", "Braços"], ["Rosca direta", "Braços"],
  ["Puxada frontal", "Costas"], ["Remada curvada", "Costas"],
  ["Agachamento livre", "Pernas"], ["Leg press", "Pernas"], ["Cadeira extensora", "Pernas"],
  ["Desenvolvimento", "Ombros"], ["Elevação lateral", "Ombros"],
];
const GRUPOS = ["Todos", "Peito", "Costas", "Pernas", "Ombros", "Braços"];
const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const ALUNOS = ["Ana Souza", "Carlos Mendes", "Juliana Costa"];
const CAMPOS: { k: Campo; l: string; ph?: string; step?: string }[] = [
  { k: "s", l: "Séries" },
  { k: "r", l: "Repetições" },
  { k: "c", l: "Carga (kg)", ph: "Livre", step: "0.5" },
  { k: "d", l: "Descanso (s)", step: "5" },
];
const INICIAL: Exercicio[] = [
  { n: "Supino reto", g: "Peito", s: "4", r: "12", c: "", d: "60" },
  { n: "Supino inclinado", g: "Peito", s: "4", r: "12", c: "", d: "60" },
  { n: "Tríceps na polia", g: "Braços", s: "4", r: "15", c: "", d: "45" },
];

function Seta({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function MontarTreino() {
  const [ficha, setFicha] = useState<Exercicio[]>(INICIAL);
  const [nome, setNome] = useState("Treino A – Peito e Tríceps");
  const [aluno, setAluno] = useState(ALUNOS[0]);
  const [dia, setDia] = useState(DIAS[0]);
  const [obs, setObs] = useState("");
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState("Todos");
  const [aviso, setAviso] = useState("");

  const totalSeries = ficha.reduce((soma, e) => soma + (Number(e.s) || 0), 0);
  const catalogo = CATALOGO.filter(
    ([n, g]) => (grupo === "Todos" || g === grupo) && n.toLowerCase().includes(busca.trim().toLowerCase())
  );

  function mostrarAviso(msg: string) {
    setAviso(msg);
    setTimeout(() => setAviso(""), 2400);
  }
  function adicionar(n: string, g: string) {
    setFicha([...ficha, { n, g, s: "3", r: "12", c: "", d: "60" }]);
  }
  function remover(i: number) {
    setFicha(ficha.filter((_, idx) => idx !== i));
  }
  function mover(i: number, delta: number) {
    const nova = [...ficha];
    [nova[i], nova[i + delta]] = [nova[i + delta], nova[i]];
    setFicha(nova);
  }
  function atualizar(i: number, k: Campo, valor: string) {
    setFicha(ficha.map((e, idx) => (idx === i ? { ...e, [k]: valor } : e)));
  }
  function salvar() {
    if (ficha.length === 0) return mostrarAviso("Adicione ao menos um exercício para salvar");
    mostrarAviso(`Treino salvo para ${aluno}`);
  }

  return (
    <div className="app">
      <Sidebar />
      <main>
        <div className="top">
          <div>
            <h1>Montar treino</h1>
            <p>Monte a ficha e atribua ao aluno.</p>
          </div>
          <div className="actions">
            <button className="btn sec" type="button" onClick={() => setFicha([])}>Limpar ficha</button>
            <button className="btn" type="button" onClick={salvar}>Salvar treino</button>
          </div>
        </div>

        <section className="card meta" aria-label="Dados da ficha">
          <label className="f">Nome da ficha
            <input className="in" value={nome} onChange={(e) => setNome(e.target.value)} />
          </label>
          <label className="f">Aluno
            <select className="in" value={aluno} onChange={(e) => setAluno(e.target.value)}>
              {ALUNOS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          <label className="f">Dia da semana
            <select className="in" value={dia} onChange={(e) => setDia(e.target.value)}>
              {DIAS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
        </section>

        <div className="cols">
          <section className="card" aria-label="Exercícios da ficha">
            <h2>Exercícios da ficha</h2>
            <div className="sum">
              <span><b>{ficha.length}</b> exercícios</span>
              <span><b>{totalSeries}</b> séries no total</span>
            </div>

            {ficha.length === 0 && (
              <div className="vazio">A ficha está vazia. Escolha exercícios no catálogo ao lado.</div>
            )}
            {ficha.map((e, i) => (
              <div className="ex" key={e.n}>
                <div className="ex-h">
                  <span className="pos">{i + 1}</span>
                  <b>{e.n}<small>{e.g}</small></b>
                  <button className="ib" type="button" aria-label={`Subir ${e.n}`} disabled={i === 0} onClick={() => mover(i, -1)}>
                    <Seta d="M6 15l6-6 6 6" />
                  </button>
                  <button className="ib" type="button" aria-label={`Descer ${e.n}`} disabled={i === ficha.length - 1} onClick={() => mover(i, 1)}>
                    <Seta d="M6 9l6 6 6-6" />
                  </button>
                  <button className="ib del" type="button" aria-label={`Remover ${e.n}`} onClick={() => remover(i)}>
                    <Seta d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
                  </button>
                </div>
                <div className="grid4">
                  {CAMPOS.map((c) => (
                    <label className="f" key={c.k}>{c.l}
                      <input
                        className="in" type="number" min="0" step={c.step} placeholder={c.ph}
                        value={e[c.k]} onChange={(ev) => atualizar(i, c.k, ev.target.value)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <label className="f" style={{ marginTop: 14 }}>Orientações para o aluno
              <textarea
                className="in" value={obs} onChange={(e) => setObs(e.target.value)}
                placeholder="Ex.: aquecer 5 minutos antes e manter a execução controlada."
              />
            </label>
          </section>

          <section className="card" aria-label="Catálogo de exercícios">
            <h2>Catálogo de exercícios</h2>
            <p className="sub">Busque e adicione à ficha</p>
            <input
              className="in" type="search" placeholder="Buscar exercício" aria-label="Buscar exercício"
              value={busca} onChange={(e) => setBusca(e.target.value)}
            />
            <div className="chips" role="group" aria-label="Filtrar por grupo muscular">
              {GRUPOS.map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g}</button>
              ))}
            </div>
            <ul className="cat">
              {catalogo.length === 0 && (
                <li className="n" style={{ color: "var(--muted)" }}>Nenhum exercício encontrado. Tente outro nome ou grupo.</li>
              )}
              {catalogo.map(([n, g]) => {
                const jaNaFicha = ficha.some((e) => e.n === n);
                return (
                  <li key={n}>
                    <div className="n">{n}<small>{g}</small></div>
                    <button className="add" type="button" disabled={jaNaFicha} onClick={() => adicionar(n, g)}>
                      {jaNaFicha ? "Na ficha" : "Adicionar"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>

      {aviso && <div className="toast" role="status" aria-live="polite">{aviso}</div>}
    </div>
  );
}
