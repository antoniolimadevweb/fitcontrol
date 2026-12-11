"use client";

import { useEffect, useState } from "react";

type Tema = "dark" | "light";

export default function TemaToggle({ className = "" }: { className?: string }) {
  const [tema, setTema] = useState<Tema>("dark");

  useEffect(() => {
    setTema(document.documentElement.dataset.tema === "light" ? "light" : "dark");
  }, []);

  function alternar() {
    const novo: Tema = tema === "dark" ? "light" : "dark";
    document.documentElement.dataset.tema = novo;
    try {
      localStorage.setItem("tj-tema", novo);
    } catch {
      // sem armazenamento: o tema vale só nesta visita
    }
    setTema(novo);
  }

  const escuro = tema === "dark";
  return (
    <button
      type="button"
      className={`tema ${className}`}
      onClick={alternar}
      aria-label={escuro ? "Mudar para o tema claro" : "Mudar para o tema escuro"}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {escuro ? (
          <path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 100 8 4 4 0 000-8z" />
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        )}
      </svg>
      <span>{escuro ? "Claro" : "Escuro"}</span>
    </button>
  );
}
