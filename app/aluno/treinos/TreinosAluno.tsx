"use client";

import { useEffect, useState, type FormEvent } from "react";
import { criarClienteNavegador } from "../../lib/supabase";
import { dataBR, fmt, hoje, paraNumero } from "../../lib/alunos";
import { dataLocal, type Carga } from "../../lib/aluno";
import { ESFORCO, duracaoTexto, relogio } from "../../lib/esforco";
import Descanso from "../../Descanso";
import VideoExercicio from "../../VideoExercicio";
import type { DadosAluno } from "../useAluno";

type Ativo = { inicio: number; treinoId: string; cargas: Record<string, string> };
const LIMITE_MS = 12 * 60 * 60 * 1000;

export default function TreinosAluno({ dados, alunoId }: { dados: DadosAluno; alunoId: string }) {
  const chave = `tj-treino-ativo-${alunoId}`;
  const [ativo, setAtivo] = useState<Ativo | null>(null);
  const [agora, setAgora] = useState(0);
  const [fim, setFim] = useState<number | null>(null);
  const [aberto, setAberto] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [treinoManual, setTreinoManual] = useState("");
  const [dataManual, setDataManual] = useState("");
  const [nivel, setNivel] = useState("");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [confirmaDescarte, setConfirmaDescarte] = useState(false);

  useEffect(() => {
    try {
      const bruto = localStorage.getItem(chave);
      if (!bruto) return;
      const salvo = JSON.parse(bruto) as Ativo;
      if (typeof salvo.inicio !== "number" || Date.now() - salvo.inicio > LIMITE_MS) {
        localStorage.removeItem(chave);
        setAviso("Um treino iniciado há mais de 12 horas foi descartado.");
        return;
      }
      setAtivo({ ...salvo, cargas: salvo.cargas ?? {} });
      setAgora(Date.now());
    } catch {
      // sem armazenamento: o cronômetro vale só nesta visita
    }
  }, [chave]);

  useEffect(() => {
    if (!ativo || fim !== null) return;
    const id = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [ativo, fim]);

  function guardar(a: Ativo | null) {
    try {
      if (a) localStorage.setItem(chave, JSON.stringify(a));
      else localStorage.removeItem(chave);
    } catch {
      // segue sem guardar
    }
  }

  function iniciar(treinoId: string) {
    const novo: Ativo = { inicio: Date.now(), treinoId, cargas: {} };
    guardar(novo);
    setAviso("");
    setAtivo(novo);
    setAgora(novo.inicio);
    setFim(null);
    window.scrollTo({ top: 0 });
  }

  function mudarCarga(exId: string, valor: string) {
    if (!ativo) return;
    const novo = { ...ativo, cargas: { ...ativo.cargas, [exId]: valor } };
    guardar(novo);
    setAtivo(novo);
  }

  function descartar() {
    if (!confirmaDescarte) {
      setConfirmaDescarte(true);
      return;
    }
    guardar(null);
    setAtivo(null);
    setFim(null);
    setConfirmaDescarte(false);
  }

  const treinoAtivo = ativo ? dados.treinos.find((t) => t.id === ativo.treinoId) ?? null : null;
  const nomes = new Map(dados.treinos.map((t) => [t.id, t.nome]));
  const ultimaCarga = new Map<string, number>();
  for (const r of dados.registros) {
    for (const c of r.cargas ?? []) if (!ultimaCarga.has(c.nome)) ultimaCarga.set(c.nome, c.kg);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    if (!nivel) return setErro("Escolha como foi o treino.");
    if (nivel === "outro" && !texto.trim()) return setErro("Escreva como foi o treino.");

    const cargas: Carga[] = [];
    if (ativo && treinoAtivo) {
      for (const ex of treinoAtivo.workout_exercises) {
        const v = paraNumero(ativo.cargas[ex.id] ?? "");
        if (v === null) continue;
        if (Number.isNaN(v) || v <= 0 || v > 1000) return setErro(`Confira a carga de ${ex.nome}.`);
        cargas.push({ nome: ex.nome, kg: v });
      }
    }

    const outro = nivel === "outro";
    const base =
      ativo && fim !== null
        ? {
            workout_id: ativo.treinoId || null,
            data: dataLocal(ativo.inicio),
            iniciado_em: new Date(ativo.inicio).toISOString(),
            finalizado_em: new Date(fim).toISOString(),
            duracao_s: Math.min(86400, Math.max(0, Math.round((fim - ativo.inicio) / 1000))),
          }
        : { workout_id: treinoManual || null, data: dataManual || hoje() };

    setSalvando(true);
    const { error } = await criarClienteNavegador().from("workout_logs").insert({
      ...base,
      student_id: alunoId,
      esforco: outro ? null : Number(nivel),
      observacao: outro ? texto.trim() : null,
      cargas: cargas.length ? cargas : null,
    });
    setSalvando(false);
    if (error) return setErro("Não foi possível salvar. Tente novamente.");

    guardar(null);
    setAtivo(null);
    setFim(null);
    setManual(false);
    setNivel("");
    setTexto("");
    await dados.recarregar();
  }

  const rodando = ativo !== null && fim === null;
  const finalizando = (ativo !== null && fim !== null) || manual;
  const duracaoFinal = ativo && fim !== null ? Math.round((fim - ativo.inicio) / 1000) : null;

  // ---------- treino em andamento ----------
  if (rodando && ativo) {
    return (
      <>
        <h1>Treino em andamento</h1>
        <p className="sub">{treinoAtivo ? treinoAtivo.nome : "Treino livre"}</p>
        <div className="cronometro" role="timer" aria-label="Tempo de treino">{relogio((agora - ativo.inicio) / 1000)}</div>

        {treinoAtivo?.orientacoes && <p className="sub" style={{ marginTop: 12 }}>{treinoAtivo.orientacoes}</p>}

        {treinoAtivo && [...treinoAtivo.workout_exercises].sort((a, b) => a.ordem - b.ordem).map((e) => {
          const ultima = ultimaCarga.get(e.nome);
          const dica = ultima != null ? `Última vez: ${fmt(ultima)} kg` : e.carga_kg != null ? `Sugerida: ${fmt(e.carga_kg)} kg` : "kg";
          return (
            <div className="ex" key={e.id} style={{ marginTop: 12 }}>
              <div className="ex-h">
                <b>{e.nome}<small>{e.series ?? "—"} x {e.repeticoes ?? "—"}</small></b>
              </div>
              <label className="f">Carga usada (kg)
                <input
                  className="in" inputMode="decimal" placeholder={dica}
                  value={ativo.cargas[e.id] ?? ""} onChange={(ev) => mudarCarga(e.id, ev.target.value)}
                />
              </label>
              <div className="acoes-ex">
                {e.descanso_s != null && <Descanso segundos={e.descanso_s} />}
                {(e.video_slug || e.video_path) && <VideoExercicio slug={e.video_slug} path={e.video_path} nome={e.nome} />}
              </div>
            </div>
          );
        })}

        <div className="formacts">
          <button className="btn" type="button" onClick={() => { setFim(Date.now()); setConfirmaDescarte(false); }}>
            Finalizar treino
          </button>
          <button className="ghost danger" type="button" onClick={descartar}>
            {confirmaDescarte ? "Confirmar descarte" : "Descartar"}
          </button>
        </div>
      </>
    );
  }

  // ---------- finalizar e registrar ----------
  if (finalizando) {
    return (
      <>
        <h1>{manual ? "Registrar treino" : "Treino finalizado"}</h1>
        {duracaoFinal !== null && <p>Duração: <b>{duracaoTexto(duracaoFinal)}</b></p>}
        <form className="card fase" onSubmit={salvar}>
          {manual && (
            <div className="formgrid">
              <label className="f">Treino
                <select className="in" value={treinoManual} onChange={(e) => setTreinoManual(e.target.value)}>
                  <option value="">Treino livre (sem ficha)</option>
                  {dados.treinos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
                </select>
              </label>
              <label className="f">Data
                <input className="in" type="date" value={dataManual} onChange={(e) => setDataManual(e.target.value)} required />
              </label>
            </div>
          )}
          <label className="f">Como foi o treino?
            <select className="in" value={nivel} onChange={(e) => setNivel(e.target.value)}>
              <option value="">Selecione</option>
              {ESFORCO.map((x) => <option key={x.valor} value={x.valor}>{x.rotulo}</option>)}
              <option value="outro">Outro (escrever)</option>
            </select>
          </label>
          {nivel === "outro" && (
            <label className="f">Escreva como foi
              <textarea className="in" value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={300} />
            </label>
          )}
          {erro && <p className="msg erro" role="alert">{erro}</p>}
          <div className="formacts" style={{ marginTop: 0 }}>
            <button className="btn" type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar treino"}</button>
            <button className="btn sec" type="button" onClick={() => { if (manual) setManual(false); else setFim(null); setErro(""); }}>
              {manual ? "Cancelar" : "Continuar treinando"}
            </button>
          </div>
        </form>
      </>
    );
  }

  // ---------- lista de treinos ----------
  return (
    <>
      <h1>Treinos</h1>
      <p className="sub">Escolha o treino de hoje e toque em iniciar.</p>
      {aviso && <p className="msg erro" role="status">{aviso}</p>}

      {dados.treinos.length === 0 && <p className="empty">Seu personal ainda não montou nenhum treino.</p>}
      {dados.treinos.map((t) => {
        const feitos = dados.registros.filter((r) => r.workout_id === t.id);
        const expandido = aberto === t.id;
        return (
          <section className="card" key={t.id} style={{ marginBottom: 12 }}>
            <h2>{t.nome}</h2>
            <p className="sub" style={{ margin: 0 }}>{t.dia_semana ?? "Qualquer dia"} · {t.workout_exercises.length} exercícios</p>
            <p className="execs">
              {feitos.length > 0
                ? `Executado ${feitos.length} ${feitos.length === 1 ? "vez" : "vezes"}, última execução em ${dataBR(feitos[0].data)}`
                : "Ainda não executado"}
            </p>
            <div className="formacts" style={{ marginTop: 0 }}>
              <button className="btn" type="button" onClick={() => iniciar(t.id)}>Iniciar treino</button>
              <button className="btn sec" type="button" aria-expanded={expandido} onClick={() => setAberto(expandido ? null : t.id)}>
                {expandido ? "Ocultar treino" : "Ver treino"}
              </button>
            </div>
            {expandido && (
              <ul className="list" style={{ marginTop: 12 }}>
                {[...t.workout_exercises].sort((a, b) => a.ordem - b.ordem).map((e) => (
                  <li key={e.id} style={{ flexWrap: "wrap" }}>
                    <div className="who"><b>{e.nome}</b></div>
                    <span className="date">{e.series ?? "—"} x {e.repeticoes ?? "—"}{e.carga_kg != null ? ` · ${fmt(e.carga_kg)} kg` : ""}</span>
                    {(e.descanso_s != null || e.video_slug || e.video_path) && (
                      <div className="acoes-ex" style={{ flexBasis: "100%" }}>
                        {e.descanso_s != null && <Descanso segundos={e.descanso_s} />}
                        {(e.video_slug || e.video_path) && <VideoExercicio slug={e.video_slug} path={e.video_path} nome={e.nome} />}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <div className="formacts">
        <button className="ghost" type="button" onClick={() => iniciar("")}>Treino livre (sem ficha)</button>
        <button className="sair" type="button" onClick={() => { setManual(true); setDataManual(hoje()); setErro(""); }}>
          Registrar sem cronômetro
        </button>
      </div>
    </>
  );
}
