"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { criarClienteNavegador } from "../lib/supabase";
import TemaToggle from "../TemaToggle";
import Avatar from "../Avatar";
import type { DadosAluno } from "./useAluno";

const ABAS = [
  { t: "Início", href: "/aluno", d: "M3 11l9-8 9 8M5 10v10h14V10" },
  { t: "Treinos", href: "/aluno/treinos", d: "M4 9v6M7.5 6v12M20 9v6M16.5 6v12M7.5 12h9" },
  { t: "Progresso", href: "/aluno/progresso", d: "M3 17l6-6 4 4 8-8M15 7h6v6" },
  { t: "Avaliações", href: "/aluno/avaliacoes", d: "M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 8h8M8 12h8M8 16h5" },
];

export default function Shell({ dados, children }: { dados: DadosAluno; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [codigo, setCodigo] = useState("");
  const [erroCodigo, setErroCodigo] = useState("");
  const [vinculando, setVinculando] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    criarClienteNavegador()
      .auth.getUser()
      .then(({ data }) => setUid(data.user?.id ?? null));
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
    await dados.recarregar();
  }

  let conteudo: ReactNode = children;
  if (dados.carregando) {
    conteudo = <p className="sub">Carregando...</p>;
  } else if (!dados.aluno) {
    conteudo = (
      <form className="card" onSubmit={vincular} style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
        <h1 style={{ fontSize: 22 }}>Falta só um passo</h1>
        <p className="sub" style={{ margin: 0 }}>Digite o código de convite que o seu personal te passou.</p>
        <label className="f">Código de convite
          <input className="in" value={codigo} onChange={(e) => setCodigo(e.target.value)} required maxLength={32} autoComplete="off" />
        </label>
        {erroCodigo && <p className="msg erro" role="alert">{erroCodigo}</p>}
        <button className="btn" type="submit" disabled={vinculando}>{vinculando ? "Verificando..." : "Vincular"}</button>
      </form>
    );
  }

  return (
    <div className="aluno-app">
      <header className="topo">
        <Link href="/aluno" className="logo" style={{ color: "inherit", textDecoration: "none" }}>
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M5 11v10M9 8v16M27 11v10M23 8v16M9 16h14" />
          </svg>
          <span>Treino<b>Junto</b></span>
        </Link>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {dados.aluno && (
            <Link href="/aluno/perfil" aria-label="Meu perfil">
              <Avatar uid={uid} nome={dados.aluno.nome} />
            </Link>
          )}
          <TemaToggle />
          <button className="ghost" type="button" onClick={sair}>Sair</button>
        </div>
      </header>

      <main className="aluno-main">{conteudo}</main>

      {dados.aluno && (
        <nav className="nav-aluno" aria-label="Principal">
          {ABAS.map((a) => (
            <Link key={a.t} href={a.href} aria-current={(a.href === "/aluno" ? path === "/aluno" : path.startsWith(a.href)) ? "page" : undefined}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={a.d} />
              </svg>
              {a.t}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
