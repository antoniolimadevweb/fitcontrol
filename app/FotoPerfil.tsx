"use client";

import { useState, type ChangeEvent } from "react";
import Avatar, { limparAvatar } from "./Avatar";
import { criarClienteNavegador } from "./lib/supabase";
import { redimensionarFoto } from "./lib/midia";

export default function FotoPerfil({ uid, nome }: { uid: string; nome: string }) {
  const [versao, setVersao] = useState(0);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [confirma, setConfirma] = useState(false);
  const caminho = `${uid}/avatar.jpg`;

  async function escolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    setErro("");
    setMsg("");
    if (!arquivo.type.startsWith("image/")) return setErro("Escolha um arquivo de imagem.");
    if (arquivo.size > 15 * 1024 * 1024) return setErro("A imagem é grande demais. Escolha uma de até 15 MB.");
    setEnviando(true);
    try {
      const foto = await redimensionarFoto(arquivo);
      const { error } = await criarClienteNavegador()
        .storage.from("avatars")
        .upload(caminho, foto, { upsert: true, contentType: "image/jpeg" });
      if (error) throw error;
      limparAvatar(uid);
      setVersao((v) => v + 1);
      setMsg("Foto atualizada.");
    } catch {
      setErro("Não foi possível enviar a foto. Tente outra imagem.");
    }
    setEnviando(false);
  }

  async function remover() {
    if (!confirma) return setConfirma(true);
    const { error } = await criarClienteNavegador().storage.from("avatars").remove([caminho]);
    setConfirma(false);
    if (error) return setErro("Não foi possível remover a foto.");
    limparAvatar(uid);
    setVersao((v) => v + 1);
    setMsg("Foto removida.");
  }

  return (
    <div>
      <div className="foto-perfil">
        <Avatar uid={uid} nome={nome} className="av xl" versao={versao} />
        <div className="formacts" style={{ marginTop: 0 }}>
          <label className="btn sec arquivo-btn">
            {enviando ? "Enviando..." : "Alterar foto"}
            <input type="file" accept="image/*" className="sr" onChange={escolher} disabled={enviando} />
          </label>
          <button className="ghost danger" type="button" onClick={remover}>
            {confirma ? "Confirmar remoção" : "Remover foto"}
          </button>
        </div>
      </div>
      {erro && <p className="msg erro" role="alert">{erro}</p>}
      {msg && <p className="msg ok" role="status">{msg}</p>}
      <p className="sub" style={{ marginTop: 10 }}>A foto é recortada em formato quadrado. Só você, seu personal ou seus alunos conseguem vê-la.</p>
    </div>
  );
}
