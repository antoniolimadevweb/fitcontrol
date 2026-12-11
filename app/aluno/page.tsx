"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "../lib/supabase";
import TemaToggle from "../TemaToggle";
import Descanso from "../Descanso";
import VideoExercicio from "../VideoExercicio";
import { dataBR, fmt, hoje, type Avaliacao } from "../lib/alunos";
import Grafico, { type Ponto } from "./Grafico";

type AlunoLogado = { id: string; nome: string };
type Treino = {
  id: string;
  nome: string;
  dia_semana: string | null;
  orientacoes: string | null;
  workout_exercises: { id: string; ordem: number; nome: string; series: number | null; repeticoes: number | null; carga_kg: number | null; descanso_s: number | null; video_slug: string | null }[];
};
type Registro = { id: string; data: string; observacao: string | null; workout_id: string | null };

const METRICAS = {
  peso: { rotulo: "Peso", unidade: "kg", campo: "peso_kg" },
  gordura: { rotulo: "Gordura corporal", unidade: "%", campo: "gordura_pct" },
  massa: { rotulo: "Massa muscular", unidade: "kg", campo: "massa_muscular_kg" },
} as const;
type Metrica = keyof typeof METRICAS;
type Campo = (typeof METRICAS)[Metrica]["campo"];

export default function PainelAluno() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(true);
  const [aluno, setAluno] = useState<AlunoLogado | null>(null);
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [metrica, setMetrica] = useState<Metrica>("peso");
  const [codigo, setCodigo] = useState("");
  const [erroCodigo, setErroCodigo] = useState("");
  const [vinculando, setVinculando] = useState(false);
  const [treinoId, setTreinoId] = useState("");
  const [data, setData] = useState("");
  const [obs, setObs] = useState("");
  const [erroReg, setErroReg] = useState("");
  const [salvandoReg, setSalvandoReg] = useState(false);

  async function carregar() {
    const supabase = criarClienteNavegador();
    const { data: al } = await supabase.from("students").select("id,nome").maybeSingle();
    if (!al) {
      setAluno(null);
      setCarregando(false);
      return;
    }
    setAluno(al as AlunoLogado);
    const [tr, av, lg] = await Promise.all([
      supabase
        .from("workouts")
        .select("id,nome,dia_semana,orientacoes,workout_exercises(id,ordem,nome,series,repeticoes,carga_kg,descanso_s,video_slug)")
        .order("created_at", { ascending: false }),
      supabase
        .from("assessments")
        .select("id,data,peso_kg,gordura_pct,massa_muscular_kg")
        .order("data", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("workout_logs")
        .select("id,data,observacao,workout_id")
        .order("data", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(10),
    ]);
    setTreinos(tr.error ? [] : ((tr.data ?? []) as Treino[]));
    setAvaliacoes(av.error ? [] : ((av.data ?? []) as Avaliacao[]));
    setRegistros(lg.error ? [] : ((lg.data ?? []) as Registro[]));
    setCarregando(false);
  }

  useEffect(() => {
    setData(hoje());
    carregar();
  }, []);

  async function sair() {
    await criarClienteNavegador().auth.signOut();
    router.push("/aluno/entrar");
    router.refresh();
  }

  async function vincular(e: FormEvent) {
    e.preventDefault();
    setErroCodigo("");
    setVinculando(true);
    const { error } = await criarClienteNavegador().rpc("vincular_aluno", { codigo });
    setVinculando(false);
    if (error) {
      setErroCodigo("Código inválido ou já utilizado. Peça um novo ao seu personal.");
      return;
    }
    setCarregando(true);
    await carregar();
  }

  async function registrar(e: FormEvent) {
    e.preventDefault();
    if (!aluno) return;
    setErroReg("");
    setSalvandoReg(true);
    const { error } = await criarClienteNavegador().from("workout_logs").insert({
      student_id: aluno.id,
      workout_id: treinoId || null,
      data: data || hoje(),
      observacao: obs.trim() || null,
    });
    setSalvandoReg(false);
    if (error) {
      setErroReg("Não foi possível registrar. Tente novamente.");
      return;
    }
    setObs("");
    await carregar();
  }

  const cabecalho = (
    <header className="topo">
      <div className="logo">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M5 11v10M9 8v16M27 11v10M23 8v16M9 16h14" />
        </svg>
        <span>Treino<b>Junto</b></span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <TemaToggle />
        <button className="ghost" type="button" onClick={sair}>Sair</button>
      </div>
    </header>
  );

  if (carregando) {
    return <div>{cabecalho}<main className="aluno-main"><p className="sub">Carregando...</p></main></div>;
  }

  if (!aluno) {
    return (
      <div>
        {cabecalho}
        <main className="aluno-main">
          <form className="card" onSubmit={vincular} style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
            <h1 style={{ fontSize: 22 }}>Falta só um passo</h1>
            <p className="sub" style={{ margin: 0 }}>Digite o código de convite que o seu personal te passou.</p>
            <label className="f">Código de convite
              <input className="in" value={codigo} onChange={(e) => setCodigo(e.target.value)} required maxLength={32} autoComplete="off" />
            </label>
            {erroCodigo && <p className="msg erro" role="alert">{erroCodigo}</p>}
            <button className="btn" type="submit" disabled={vinculando}>{vinculando ? "Verificando..." : "Vincular"}</button>
          </form>
        </main>
      </div>
    );
  }

  const nomesTreino = new Map(treinos.map((t) => [t.id, t.nome]));
  const serie = (campo: Campo): Ponto[] =>
    avaliacoes.filter((a) => a[campo] != null).map((a) => ({ rotulo: dataBR(a.data).slice(0, 5), valor: Number(a[campo]) }));
  const { rotulo, unidade, campo } = METRICAS[metrica];
  const todos = serie(campo);
  const pontos = todos.slice(-8);
  const variacao = todos.length >= 2 ? todos[todos.length - 1].valor - todos[0].valor : 0;
  const sinal = variacao > 0 ? "+" : variacao < 0 ? "−" : "";

  return (
    <div>
      {cabecalho}
      <main className="aluno-main">
        <h1>Olá, {aluno.nome.split(" ")[0]}!</h1>
        <p className="sub">Veja seus treinos, registre o que você fez e acompanhe sua evolução.</p>

        <section className="card">
          <h2>Meus treinos</h2>
          {treinos.length === 0 && <p className="empty">Seu personal ainda não montou nenhum treino.</p>}
          {treinos.map((t) => (
            <div className="ex" key={t.id}>
              <div className="ex-h">
                <b>{t.nome}{t.dia_semana && <small>{t.dia_semana}</small>}</b>
              </div>
              <ul className="list">
                {[...t.workout_exercises].sort((a, b) => a.ordem - b.ordem).map((e) => (
                  <li key={e.id} style={{ flexWrap: "wrap" }}>
                    <div className="who"><b>{e.nome}</b></div>
                    <span className="date">
                      {e.series ?? "—"} x {e.repeticoes ?? "—"}
                      {e.carga_kg != null ? ` · ${fmt(e.carga_kg)} kg` : ""}
                    </span>
                    {(e.descanso_s != null || e.video_slug) && (
                      <div style={{ flexBasis: "100%", display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {e.descanso_s != null && <Descanso segundos={e.descanso_s} />}
                        {e.video_slug && <VideoExercicio slug={e.video_slug} nome={e.nome} />}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {t.orientacoes && <p className="sub" style={{ margin: "10px 0 0" }}>{t.orientacoes}</p>}
            </div>
          ))}
        </section>

        <section className="card">
          <h2>Registrar treino feito</h2>
          <p className="sub">Conte ao seu personal o que você treinou.</p>
          <form onSubmit={registrar} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="formgrid">
              <label className="f">Treino
                <select className="in" value={treinoId} onChange={(e) => setTreinoId(e.target.value)}>
                  <option value="">Treino livre (sem ficha)</option>
                  {treinos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
                </select>
              </label>
              <label className="f">Data
                <input className="in" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
              </label>
              <label className="f full">Como foi? (opcional)
                <textarea className="in" value={obs} onChange={(e) => setObs(e.target.value)} maxLength={300} />
              </label>
            </div>
            {erroReg && <p className="msg erro" role="alert">{erroReg}</p>}
            <div><button className="btn" type="submit" disabled={salvandoReg}>{salvandoReg ? "Salvando..." : "Registrar"}</button></div>
          </form>
          <ul className="list" style={{ marginTop: 14 }}>
            {registros.length === 0 && <li className="empty">Nenhum treino registrado ainda.</li>}
            {registros.map((r) => (
              <li key={r.id}>
                <div className="who">
                  <b>{r.workout_id ? nomesTreino.get(r.workout_id) ?? "Treino" : "Treino livre"}</b>
                  {r.observacao && <small style={{ color: "var(--muted)" }}>{r.observacao}</small>}
                </div>
                <span className="date">{dataBR(r.data)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="head">
            <div>
              <h2>Minha evolução</h2>
              <p className="sub" style={{ margin: 0 }}>
                {todos.length >= 2
                  ? `${rotulo}: ${sinal}${fmt(Math.abs(variacao))} ${unidade} desde a primeira avaliação`
                  : "O gráfico aparece depois de duas avaliações do seu personal."}
              </p>
            </div>
            <div className="tabs" role="group" aria-label="Escolher indicador" style={{ marginBottom: 0 }}>
              {(Object.keys(METRICAS) as Metrica[]).map((k) => (
                <button key={k} type="button" className="tab" aria-pressed={metrica === k} onClick={() => setMetrica(k)}>
                  {METRICAS[k].rotulo}
                </button>
              ))}
            </div>
          </div>
          {pontos.length >= 2 && <Grafico pontos={pontos} rotulo={rotulo} unidade={unidade} />}
          {avaliacoes.length > 0 && (
            <div style={{ overflowX: "auto", marginTop: 12 }}>
              <table className="tbl">
                <thead><tr><th>Data</th><th>Peso</th><th>Gordura</th><th>Massa muscular</th></tr></thead>
                <tbody>
                  {[...avaliacoes].reverse().map((a) => (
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
      </main>
    </div>
  );
}
