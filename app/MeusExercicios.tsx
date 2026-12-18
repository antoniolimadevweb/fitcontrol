"use client";

import { useEffect, useState, type FormEvent } from "react";
import { criarClienteNavegador } from "./lib/supabase";
import VideoExercicio from "./VideoExercicio";
import { GRUPOS } from "./lib/exercicios";

type Meu = { id: string; nome: string; grupo: string; video_path: string | null };

const LIMITE = 50 * 1024 * 1024;
const GRUPOS_MEUS = [...GRUPOS.filter((g) => g !== "Todos"), "Outro"];

export default function MeusExercicios({
  onAdicionar, nomesNaFicha,
}: { onAdicionar: (nome: string, grupo: string, videoPath: string | null) => void; nomesNaFicha: string[] }) {
  const [lista, setLista] = useState<Meu[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [grupo, setGrupo] = useState("Outro");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [confirma, setConfirma] = useState("");

  async function carregar() {
    const { data } = await criarClienteNavegador()
      .from("custom_exercises")
      .select("id,nome,grupo,video_path")
      .order("nome");
    setLista((data ?? []) as Meu[]);
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    if (!nome.trim()) return setErro("Dê um nome ao exercício.");
    if (arquivo && !arquivo.type.startsWith("video/")) return setErro("Escolha um arquivo de vídeo.");
    if (arquivo && arquivo.size > LIMITE) return setErro("O vídeo passa de 50 MB. Grave um mais curto ou reduza a qualidade.");

    setEnviando(true);
    const supabase = criarClienteNavegador();
    let caminho: string | null = null;
    if (arquivo) {
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id;
      if (!uid) {
        setEnviando(false);
        return setErro("Entre novamente para enviar o vídeo.");
      }
      const extensao = (arquivo.name.split(".").pop() ?? "").toLowerCase();
      const ext = ["mp4", "webm", "mov"].includes(extensao) ? extensao : "mp4";
      caminho = `${uid}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("exercise-videos").upload(caminho, arquivo, { contentType: arquivo.type });
      if (error) {
        setEnviando(false);
        return setErro("Não foi possível enviar o vídeo. Confira o tamanho e tente de novo.");
      }
    }
    const { error } = await supabase.from("custom_exercises").insert({ nome: nome.trim(), grupo, video_path: caminho });
    if (error) {
      if (caminho) await supabase.storage.from("exercise-videos").remove([caminho]);
      setEnviando(false);
      return setErro("Não foi possível salvar o exercício.");
    }
    setEnviando(false);
    setNome("");
    setArquivo(null);
    setGrupo("Outro");
    setAberto(false);
    await carregar();
  }

  async function excluir(m: Meu) {
    if (confirma !== m.id) return setConfirma(m.id);
    const supabase = criarClienteNavegador();
    const { error } = await supabase.from("custom_exercises").delete().eq("id", m.id);
    setConfirma("");
    if (error) return;
    if (m.video_path) await supabase.storage.from("exercise-videos").remove([m.video_path]);
    await carregar();
  }

  return (
    <section className="card" aria-label="Meus exercícios">
      <div className="head">
        <div>
          <h2>Meus exercícios</h2>
          <p className="sub" style={{ margin: 0 }}>Com o seu próprio vídeo</p>
        </div>
        <button className="btn sec" type="button" onClick={() => setAberto(!aberto)}>{aberto ? "Fechar" : "+ Novo"}</button>
      </div>

      {aberto && (
        <form className="fase" onSubmit={criar} style={{ marginBottom: 12 }}>
          <label className="f">Nome do exercício
            <input className="in" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} required />
          </label>
          <label className="f">Grupo muscular
            <select className="in" value={grupo} onChange={(e) => setGrupo(e.target.value)}>
              {GRUPOS_MEUS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label className="f">Vídeo (opcional, até 50 MB)
            <input
              className="in" type="file" accept="video/mp4,video/webm,video/quicktime"
              onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
            />
          </label>
          <p className="sub" style={{ margin: 0 }}>Dica: grave de 10 a 30 segundos, de preferência em MP4.</p>
          {erro && <p className="msg erro" role="alert">{erro}</p>}
          <div>
            <button className="btn" type="submit" disabled={enviando}>
              {enviando ? "Enviando... pode levar um tempo" : "Salvar exercício"}
            </button>
          </div>
        </form>
      )}

      <ul className="list">
        {carregando && <li className="empty">Carregando...</li>}
        {!carregando && lista.length === 0 && <li className="empty">Você ainda não criou exercícios próprios.</li>}
        {lista.map((m) => {
          const naFicha = nomesNaFicha.includes(m.nome);
          return (
            <li key={m.id} style={{ flexWrap: "wrap" }}>
              <div className="who"><b>{m.nome}</b><small style={{ color: "var(--muted)" }}>{m.grupo}{m.video_path ? " · com vídeo" : ""}</small></div>
              <button className="add" type="button" disabled={naFicha} onClick={() => onAdicionar(m.nome, m.grupo, m.video_path)}>
                {naFicha ? "Na ficha" : "Adicionar"}
              </button>
              <button className="ghost" type="button" onClick={() => excluir(m)}>
                {confirma === m.id ? "Confirmar" : "Excluir"}
              </button>
              {confirma === m.id && m.video_path && (
                <p className="msg erro" style={{ flexBasis: "100%" }}>
                  Os treinos já salvos com este exercício deixam de mostrar o vídeo.
                </p>
              )}
              {m.video_path && (
                <div className="acoes-ex" style={{ flexBasis: "100%", marginTop: 0 }}>
                  <VideoExercicio path={m.video_path} nome={m.nome} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
