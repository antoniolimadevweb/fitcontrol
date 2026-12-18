"use client";

import { useEffect, useState } from "react";
import { urlAssinada } from "./lib/midia";
import { iniciais } from "./lib/alunos";

const cache = new Map<string, { url: string | null; ate: number }>();

export function limparAvatar(uid: string) {
  cache.delete(uid);
}

async function buscar(uid: string): Promise<string | null> {
  const guardado = cache.get(uid);
  if (guardado && guardado.ate > Date.now()) return guardado.url;
  const url = await urlAssinada("avatars", `${uid}/avatar.jpg`);
  cache.set(uid, { url, ate: Date.now() + (url ? 50 : 5) * 60 * 1000 });
  return url;
}

// Mostra a foto da pessoa, ou as iniciais quando ela ainda não enviou uma.
export default function Avatar({
  uid, nome, className = "av", versao = 0,
}: { uid: string | null | undefined; nome: string; className?: string; versao?: number }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    if (!uid) {
      setUrl(null);
      return;
    }
    buscar(uid).then((u) => {
      if (ativo) setUrl(u);
    });
    return () => {
      ativo = false;
    };
  }, [uid, versao]);

  return (
    <span className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt={`Foto de ${nome}`} /> : iniciais(nome)}
    </span>
  );
}
