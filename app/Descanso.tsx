"use client";

import { useEffect, useRef, useState } from "react";

type Estado = "parado" | "rodando" | "pronto";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function avisar(ctx: AudioContext | null) {
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    // vibração indisponível
  }
  if (!ctx) return;
  try {
    [0, 0.35].forEach((atraso) => {
      const osc = ctx.createOscillator();
      const ganho = ctx.createGain();
      osc.frequency.value = 880;
      ganho.gain.value = 0.2;
      osc.connect(ganho);
      ganho.connect(ctx.destination);
      osc.start(ctx.currentTime + atraso);
      osc.stop(ctx.currentTime + atraso + 0.25);
    });
  } catch {
    // som indisponível
  }
}

export default function Descanso({ segundos }: { segundos: number }) {
  const [estado, setEstado] = useState<Estado>("parado");
  const [restante, setRestante] = useState(segundos);
  const alvo = useRef(0);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (estado !== "rodando") return;
    const id = window.setInterval(() => {
      const r = Math.max(0, Math.ceil((alvo.current - Date.now()) / 1000));
      setRestante(r);
      if (r === 0) {
        window.clearInterval(id);
        setEstado("pronto");
        avisar(audio.current);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [estado]);

  function clicar() {
    if (estado === "rodando") {
      setEstado("parado");
      return;
    }
    try {
      if (!audio.current) {
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audio.current = new Ctx();
      }
      void audio.current.resume();
    } catch {
      // sem áudio: a contagem funciona do mesmo jeito
    }
    alvo.current = Date.now() + segundos * 1000;
    setRestante(segundos);
    setEstado("rodando");
  }

  const texto = estado === "rodando" ? mmss(restante) : estado === "pronto" ? "Pronto!" : `${segundos}s`;

  return (
    <>
      <button
        type="button"
        className="pilula"
        data-estado={estado}
        onClick={clicar}
        aria-label={estado === "rodando" ? "Parar o cronômetro de descanso" : `Iniciar descanso de ${segundos} segundos`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 2M9 2h6" />
        </svg>
        <span>Descanso</span>
        <b>{texto}</b>
      </button>
      <span className="sr" role="status">{estado === "pronto" ? "Descanso concluído" : ""}</span>
    </>
  );
}
