"use client";

import { useEffect, useState } from "react";
import { urlVideo } from "./lib/exercicios";
import { urlAssinada } from "./lib/midia";

export default function VideoExercicio({
  slug, path, nome,
}: { slug?: string | null; path?: string | null; nome: string }) {
  const [aberto, setAberto] = useState(false);
  const [url, setUrl] = useState<string | null>(slug ? urlVideo(slug) : null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (!aberto || slug || !path || url) return;
    urlAssinada("exercise-videos", path).then((u) => (u ? setUrl(u) : setFalhou(true)));
  }, [aberto, slug, path, url]);

  return (
    <>
      <button type="button" className="pilula" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M10 9.5v5l4.5-2.5z" />
        </svg>
        <span>{aberto ? "Ocultar execução" : "Ver execução"}</span>
      </button>
      {aberto && url && (
        <video
          className="video-ex" src={url} autoPlay muted loop playsInline controls preload="metadata"
          aria-label={`Demonstração: ${nome}`}
        />
      )}
      {aberto && !url && !falhou && <p className="sub" style={{ flexBasis: "100%", margin: 0 }}>Carregando vídeo...</p>}
      {aberto && falhou && <p className="msg erro" style={{ flexBasis: "100%" }}>Não foi possível carregar o vídeo.</p>}
    </>
  );
}
