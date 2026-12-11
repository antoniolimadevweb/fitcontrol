"use client";

import { useState } from "react";
import { urlVideo } from "./lib/exercicios";

export default function VideoExercicio({ slug, nome }: { slug: string; nome: string }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button type="button" className="pilula" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M10 9.5v5l4.5-2.5z" />
        </svg>
        <span>{aberto ? "Ocultar execução" : "Ver execução"}</span>
      </button>
      {aberto && (
        <video
          className="video-ex"
          src={urlVideo(slug)}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="metadata"
          aria-label={`Demonstração: ${nome}`}
        />
      )}
    </>
  );
}
