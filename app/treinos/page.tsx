"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "../Sidebar";
import Descanso from "../Descanso";
import MeusExercicios from "../MeusExercicios";
import { criarClienteNavegador } from "../lib/supabase";
import { paraNumero } from "../lib/alunos";
import { BIBLIOTECA, GRUPOS, normalizar, urlVideo } from "../lib/exercicios";

type Campo = "s" | "r" | "c";
type Exercicio = { n: string; g: string; slug: string | null; videoPath: string | null; s: string; r: string; c: string; d: "60" | "90" };
type AlunoOpcao = { id: string; nome: string };
type TreinoSalvo = { id: string; nome: string; dia_semana: string | null; workout_exercises: { id: string }[] };

const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const CAMPOS: { k: Campo; l: string; ph?: string; step?: string }[] = [
  { k: "s", l: "Séries" },
  { k: "r", l: "Repetições" },
  { k: "c", l: "Carga (kg)", ph: "Livre", step: "0.5" },
];

function Seta({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function MontarTreino() {
  const [alunos, setAlunos] = useState<AlunoOpcao[]>([]);
  const [carregandoAlunos, setCarregandoAlunos] = useState(true);
  const [alunoId, setAlunoId] = useState("");
  const [salvos, setSalvos] = useState<TreinoSalvo[]>([]);
  const [confirmando, setConfirmando] = useState("");
  const [ficha, setFicha] = useState<Exercicio[]>([]);
  const [nome, setNome] = useState("Treino A");
  const [dia, setDia] = useState(DIAS[0]);
  const [obs, setObs] = useState("");
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState("Todos");
  const [previa, setPrevia] = useState<string | null>(null);
  const [personalizado, setPersonalizado] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function carregarSalvos(id: string) {
    const { data } = await criarClienteNavegador()
      .from("workouts")
      .select("id,nome,dia_semana,workout_exercises(id)")
      .eq("student_id", id)
      .order("created_at", { ascending: false });
    setSalvos((data ?? []) as TreinoSalvo[]);
  }

  useEffect(() => {
    (async () => {
      const { data } = await criarClienteNavegador().from("students").select("id,nome").order("nome");
      const lista = (data ?? []) as AlunoOpcao[];
      setAlunos(lista);
      if (lista.length) setAlunoId(lista[0].id);
      setCarregandoAlunos(false);
    })();
  }, []);

  useEffect(() => {
    if (alunoId) carregarSalvos(alunoId);
  }, [alunoId]);

  const totalSeries = ficha.reduce((soma, e) => soma + (Number(e.s) || 0), 0);
  const catalogo = BIBLIOTECA.filter(
    (x) => (grupo === "Todos" || x.grupo === grupo) && normalizar(x.nome).includes(normalizar(busca.trim()))
  );

  function mostrarAviso(msg: string) {
    setAviso(msg);
    setTimeout(() => setAviso(""), 2800);
  }
  function adicionar(n: string, g: string, slug: string | null, videoPath: string | null = null) {
    setFicha([...ficha, { n, g, slug, videoPath, s: "3", r: "12", c: "", d: "60" }]);
  }
  function mover(i: number, delta: number) {
    const nova = [...ficha];
    [nova[i], nova[i + delta]] = [nova[i + delta], nova[i]];
    setFicha(nova);
  }
  function atualizar(i: number, k: Campo, valor: string) {
    setFicha(ficha.map((e, idx) => (idx === i ? { ...e, [k]: valor } : e)));
  }
  function atualizarDescanso(i: number, valor: "60" | "90") {
    setFicha(ficha.map((e, idx) => (idx === i ? { ...e, d: valor } : e)));
  }

  async function salvar() {
    if (!alunoId) return mostrarAviso("Escolha um aluno");
    if (!nome.trim()) return mostrarAviso("Dê um nome à ficha");
    if (ficha.length === 0) return mostrarAviso("Adicione ao menos um exercício");

    const linhas = [];
    for (let i = 0; i < ficha.length; i++) {
      const e = ficha[i];
      const s = paraNumero(e.s), r = paraNumero(e.r), c = paraNumero(e.c);
      const inteiroOk = (v: number | null, max: number) => v !== null && Number.isInteger(v) && v >= 1 && v <= max;
      if (!inteiroOk(s, 99) || !inteiroOk(r, 999)) {
        return mostrarAviso(`Confira séries e repetições de ${e.n}`);
      }
      if (c !== null && (Number.isNaN(c) || c < 0 || c > 1000)) {
        return mostrarAviso(`Confira a carga de ${e.n}`);
      }
      linhas.push({
        ordem: i, nome: e.n, grupo: e.g, video_slug: e.slug, video_path: e.videoPath,
        series: s, repeticoes: r, carga_kg: c, descanso_s: Number(e.d),
      });
    }

    setSalvando(true);
    const supabase = criarClienteNavegador();
    const { data: treino, error } = await supabase
      .from("workouts")
      .insert({ student_id: alunoId, nome: nome.trim(), dia_semana: dia, orientacoes: obs.trim() || null })
      .select("id")
      .single();
    if (error || !treino) {
      setSalvando(false);
      return mostrarAviso("Não foi possível salvar o treino");
    }
    const { error: erroEx } = await supabase
      .from("workout_exercises")
      .insert(linhas.map((l) => ({ ...l, workout_id: treino.id })));
    if (erroEx) {
      await supabase.from("workouts").delete().eq("id", treino.id);
      setSalvando(false);
      return mostrarAviso("Não foi possível salvar os exercícios");
    }
    setSalvando(false);
    setFicha([]);
    setObs("");
    mostrarAviso("Treino salvo");
    await carregarSalvos(alunoId);
  }

  async function remover(id: string) {
    if (confirmando !== id) {
      setConfirmando(id);
      return;
    }
    const { error } = await criarClienteNavegador().from("workouts").delete().eq("id", id);
    setConfirmando("");
    if (error) return mostrarAviso("Não foi possível remover");
    await carregarSalvos(alunoId);
  }

  if (!carregandoAlunos && alunos.length === 0) {
    return (
      <div className="app">
        <Sidebar />
        <main>
          <h1>Montar treino</h1>
          <p className="sub">Para montar um treino, cadastre primeiro um aluno.</p>
          <Link className="btn" href="/alunos">Cadastrar aluno</Link>
        </main>
      </div>
    );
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
            <button className="btn" type="button" onClick={salvar} disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar treino"}
            </button>
          </div>
        </div>

        <section className="card meta" aria-label="Dados da ficha">
          <label className="f">Nome da ficha
            <input className="in" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} />
          </label>
          <label className="f">Aluno
            <select className="in" value={alunoId} onChange={(e) => setAlunoId(e.target.value)}>
              {alunos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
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
              <div className="vazio">A ficha está vazia. Escolha exercícios na biblioteca ao lado.</div>
            )}
            {ficha.map((e, i) => (
              <div className="ex" key={`${e.n}-${i}`}>
                <div className="ex-h">
                  <span className="pos">{i + 1}</span>
                  <b>{e.n}<small>{e.g}</small></b>
                  <button className="ib" type="button" aria-label={`Subir ${e.n}`} disabled={i === 0} onClick={() => mover(i, -1)}>
                    <Seta d="M6 15l6-6 6 6" />
                  </button>
                  <button className="ib" type="button" aria-label={`Descer ${e.n}`} disabled={i === ficha.length - 1} onClick={() => mover(i, 1)}>
                    <Seta d="M6 9l6 6 6-6" />
                  </button>
                  <button className="ib del" type="button" aria-label={`Remover ${e.n}`} onClick={() => setFicha(ficha.filter((_, idx) => idx !== i))}>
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
                  <label className="f">Descanso
                    <select className="in" value={e.d} onChange={(ev) => atualizarDescanso(i, ev.target.value as "60" | "90")}>
                      <option value="60">60 segundos</option>
                      <option value="90">90 segundos</option>
                    </select>
                  </label>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
                  <Descanso segundos={Number(e.d)} />
                  <small style={{ color: "var(--muted)" }}>Teste o cronômetro como o aluno vai ver.</small>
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

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <section className="card" aria-label="Biblioteca de exercícios">
              <h2>Biblioteca de exercícios</h2>
              <p className="sub">Com vídeo de demonstração. Busque e adicione à ficha.</p>
              <input
                className="in" type="search" placeholder="Buscar exercício" aria-label="Buscar exercício"
                value={busca} onChange={(e) => setBusca(e.target.value)}
              />
              <div className="chips" role="group" aria-label="Filtrar por grupo">
                {GRUPOS.map((g) => (
                  <button key={g} type="button" className="chip" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{g}</button>
                ))}
              </div>
              <ul className="cat">
                {catalogo.length === 0 && (
                  <li className="n" style={{ color: "var(--muted)" }}>Nenhum exercício encontrado. Tente outro nome ou grupo.</li>
                )}
                {catalogo.map((x) => {
                  const jaNaFicha = ficha.some((e) => e.slug === x.slug);
                  const aberto = previa === x.slug;
                  return (
                    <li key={x.slug} style={{ flexWrap: "wrap" }}>
                      <div className="n">{x.nome}<small>{x.grupo}</small></div>
                      <button className="ghost" type="button" aria-expanded={aberto} onClick={() => setPrevia(aberto ? null : x.slug)}>
                        {aberto ? "Ocultar" : "Vídeo"}
                      </button>
                      <button className="add" type="button" disabled={jaNaFicha} onClick={() => adicionar(x.nome, x.grupo, x.slug)}>
                        {jaNaFicha ? "Na ficha" : "Adicionar"}
                      </button>
                      {aberto && (
                        <video className="video-ex" src={urlVideo(x.slug)} autoPlay muted loop playsInline controls preload="metadata" aria-label={`Demonstração: ${x.nome}`} />
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="custom">
                <input
                  className="in" placeholder="Outro exercício (sem vídeo)" aria-label="Nome de outro exercício"
                  value={personalizado} onChange={(e) => setPersonalizado(e.target.value)} maxLength={80}
                />
                <button
                  className="add" type="button"
                  onClick={() => {
                    const n = personalizado.trim();
                    if (!n) return;
                    adicionar(n, "Outro", null);
                    setPersonalizado("");
                  }}
                >
                  Adicionar
                </button>
              </div>
            </section>

            <MeusExercicios onAdicionar={(n, g, v) => adicionar(n, g, null, v)} nomesNaFicha={ficha.map((e) => e.n)} />

            <section className="card" aria-label="Treinos salvos do aluno">
              <h2>Treinos salvos</h2>
              <p className="sub">Deste aluno</p>
              <ul className="list">
                {salvos.length === 0 && <li className="empty">Nenhum treino salvo ainda.</li>}
                {salvos.map((t) => (
                  <li key={t.id}>
                    <div className="who">
                      <b>{t.nome}</b>
                      <small style={{ color: "var(--muted)" }}>
                        {t.dia_semana ? `${t.dia_semana} · ` : ""}{t.workout_exercises.length} exercícios
                      </small>
                    </div>
                    <button className="ghost" type="button" onClick={() => remover(t.id)}>
                      {confirmando === t.id ? "Confirmar" : "Remover"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      {aviso && <div className="toast" role="status" aria-live="polite">{aviso}</div>}
    </div>
  );
}
