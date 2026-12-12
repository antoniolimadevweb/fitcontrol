"use client";

import { useEffect, useState, type FormEvent } from "react";
import { criarClienteNavegador } from "../lib/supabase";
import { dataBR, hoje } from "../lib/alunos";
import { ESFORCO, duracaoTexto, relogio, rotuloEsforco } from "../lib/esforco";

export type Registro = {
  id: string;
  data: string;
  observacao: string | null;
  workout_id: string | null;
  duracao_s: number | null;
  esforco: number | null;
};
type TreinoOpcao = { id: string; nome: string };
type Ativo = { inicio: number; treinoId: string };

const LIMITE_MS = 12 * 60 * 60 * 1000;

const dataLocal = (ms: number) => {
  const d = new Date(ms);
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
};

export default function RegistrarTreino({
  alunoId, treinos, registros, onSalvo,
}: {
  alunoId: string;
  treinos: TreinoOpcao[];
  registros: Registro[];
  onSalvo: () => Promise<void>;
}) {
  const chave = `tj-treino-ativo-${alunoId}`;
  const [ativo, setAtivo] = useState<Ativo | null>(null);
  const [agora, setAgora] = useState(0);
  const [fim, setFim] = useState<number | null>(null);
  const [treinoId, setTreinoId] = useState("");
  const [manual, setManual] = useState(false);
  const [dataManual, setDataManual] = useState("");
  const [nivel, setNivel] = useState("");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [confirmaDescarte, setConfirmaDescarte] = useState(false);

  // Se a página for recarregada no meio do treino, o cronômetro continua de onde estava.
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
      setAtivo(salvo);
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

  function iniciar() {
    const novo: Ativo = { inicio: Date.now(), treinoId };
    try {
      localStorage.setItem(chave, JSON.stringify(novo));
    } catch {
      // segue sem guardar
    }
    setAviso("");
    setAtivo(novo);
    setAgora(novo.inicio);
    setFim(null);
  }

  function descartar() {
    if (!confirmaDescarte) {
      setConfirmaDescarte(true);
      return;
    }
    try {
      localStorage.removeItem(chave);
    } catch {
      // nada a fazer
    }
    setAtivo(null);
    setFim(null);
    setConfirmaDescarte(false);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    if (!nivel) {
      setErro("Escolha como foi o treino.");
      return;
    }
    if (nivel === "outro" && !texto.trim()) {
      setErro("Escreva como foi o treino.");
      return;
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
        : { workout_id: treinoId || null, data: dataManual || hoje() };

    setSalvando(true);
    const { error } = await criarClienteNavegador().from("workout_logs").insert({
      ...base,
      student_id: alunoId,
      esforco: outro ? null : Number(nivel),
      observacao: outro ? texto.trim() : null,
    });
    setSalvando(false);
    if (error) {
      setErro("Não foi possível salvar. Tente novamente.");
      return;
    }
    try {
      localStorage.removeItem(chave);
    } catch {
      // nada a fazer
    }
    setAtivo(null);
    setFim(null);
    setManual(false);
    setNivel("");
    setTexto("");
    await onSalvo();
  }

  const nomes = new Map(treinos.map((t) => [t.id, t.nome]));
  const rodando = ativo !== null && fim === null;
  const finalizando = (ativo !== null && fim !== null) || manual;
  const duracaoFinal = ativo && fim !== null ? Math.round((fim - ativo.inicio) / 1000) : null;

  return (
    <section className="card">
      <h2>Meu treino</h2>
      <p className="sub">Inicie quando começar e finalize quando terminar. O tempo fica registrado.</p>
      {aviso && <p className="msg erro" role="status">{aviso}</p>}

      {!rodando && !finalizando && (
        <div className="fase">
          <label className="f">Qual treino você vai fazer?
            <select className="in" value={treinoId} onChange={(e) => setTreinoId(e.target.value)}>
              <option value="">Treino livre (sem ficha)</option>
              {treinos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
          </label>
          <div className="formacts" style={{ marginTop: 0 }}>
            <button className="btn" type="button" onClick={iniciar}>Iniciar treino</button>
            <button className="sair" type="button" onClick={() => { setManual(true); setDataManual(hoje()); setErro(""); }}>
              Registrar sem cronômetro
            </button>
          </div>
        </div>
      )}

      {rodando && ativo && (
        <div className="fase">
          <p className="sub" style={{ margin: 0 }}>
            Treino em andamento: {ativo.treinoId ? nomes.get(ativo.treinoId) ?? "Treino" : "Treino livre"}
          </p>
          <div className="cronometro" role="timer" aria-label="Tempo de treino">{relogio((agora - ativo.inicio) / 1000)}</div>
          <div className="formacts" style={{ marginTop: 0 }}>
            <button className="btn" type="button" onClick={() => { setFim(Date.now()); setConfirmaDescarte(false); }}>
              Finalizar treino
            </button>
            <button className="ghost danger" type="button" onClick={descartar}>
              {confirmaDescarte ? "Confirmar descarte" : "Descartar"}
            </button>
          </div>
        </div>
      )}

      {finalizando && (
        <form className="fase" onSubmit={salvar}>
          {duracaoFinal !== null ? (
            <p style={{ margin: 0 }}>Treino finalizado. Duração: <b>{duracaoTexto(duracaoFinal)}</b></p>
          ) : (
            <div className="formgrid">
              <label className="f">Treino
                <select className="in" value={treinoId} onChange={(e) => setTreinoId(e.target.value)}>
                  <option value="">Treino livre (sem ficha)</option>
                  {treinos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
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
            <button
              className="btn sec" type="button"
              onClick={() => { if (manual) setManual(false); else setFim(null); setErro(""); }}
            >
              {manual ? "Cancelar" : "Continuar treinando"}
            </button>
          </div>
        </form>
      )}

      <ul className="list" style={{ marginTop: 14 }}>
        {registros.length === 0 && <li className="empty">Nenhum treino registrado ainda.</li>}
        {registros.map((r) => {
          const partes = [duracaoTexto(r.duracao_s), rotuloEsforco(r.esforco), r.observacao].filter(Boolean);
          return (
            <li key={r.id}>
              <div className="who">
                <b>{r.workout_id ? nomes.get(r.workout_id) ?? "Treino" : "Treino livre"}</b>
                {partes.length > 0 && <small style={{ color: "var(--muted)" }}>{partes.join(" · ")}</small>}
              </div>
              <span className="date">{dataBR(r.data)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
