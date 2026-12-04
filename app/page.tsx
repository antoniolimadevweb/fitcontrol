"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "./Sidebar";
import { criarClienteNavegador } from "./lib/supabase";
import { STATUS, iniciais, type StatusAluno } from "./lib/alunos";

type Resumo = { id: string; nome: string; status: StatusAluno; objetivo: string | null };

const ICONES = {
  alunos: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6",
  avaliacoes: "M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 8h8M8 12h8M8 16h5",
  treinos: "M4 9v6M7.5 6v12M20 9v6M16.5 6v12M7.5 12h9",
};

export default function Home() {
  const [nome, setNome] = useState("");
  const [alunos, setAlunos] = useState<Resumo[]>([]);
  const [totais, setTotais] = useState({ avaliacoes: 0, treinos: 0 });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      const supabase = criarClienteNavegador();
      const [usuario, al, av, tr] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("students").select("id,nome,status,objetivo").order("created_at", { ascending: false }),
        supabase.from("assessments").select("id", { count: "exact", head: true }),
        supabase.from("workouts").select("id", { count: "exact", head: true }),
      ]);
      setNome(usuario.data.user?.user_metadata?.nome ?? "");
      setAlunos((al.data ?? []) as Resumo[]);
      setTotais({ avaliacoes: av.count ?? 0, treinos: tr.count ?? 0 });
      setCarregando(false);
    })();
  }, []);

  const ativos = alunos.filter((a) => a.status !== "inativo").length;
  const kpis = [
    { v: ativos, l: "Alunos ativos", d: ICONES.alunos },
    { v: totais.avaliacoes, l: "Avaliações registradas", d: ICONES.avaliacoes },
    { v: totais.treinos, l: "Treinos cadastrados", d: ICONES.treinos },
  ];

  return (
    <div className="app">
      <Sidebar />
      <main>
        <div className="top">
          <div>
            <h1>Olá, {nome.split(" ")[0] || "Personal"}!</h1>
            <p>Aqui está um resumo da sua rotina.</p>
          </div>
          <Link className="btn" href="/alunos">+ Novo aluno</Link>
        </div>

        <section className="kpis" aria-label="Resumo">
          {kpis.map((k) => (
            <div className="card kpi" key={k.l}>
              <div className="ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={k.d} />
                </svg>
              </div>
              <div><strong>{carregando ? "–" : k.v}</strong><span>{k.l}</span></div>
            </div>
          ))}
        </section>

        <section className="card">
          <div className="head">
            <h2>Alunos recentes</h2>
            <Link className="ghost" href="/alunos">Ver todos</Link>
          </div>
          <ul className="list">
            {carregando && <li className="empty">Carregando...</li>}
            {!carregando && alunos.length === 0 && (
              <li className="empty">Você ainda não tem alunos. Cadastre o primeiro em “Novo aluno”.</li>
            )}
            {alunos.slice(0, 5).map((a) => (
              <li key={a.id}>
                <div className="av">{iniciais(a.nome)}</div>
                <div className="who">
                  <b>{a.nome}</b>
                  <span className={`st ${STATUS[a.status].cor}`}>{STATUS[a.status].rotulo}</span>
                </div>
                <Link className="ghost" href={`/alunos/${a.id}`}>Ver perfil</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
