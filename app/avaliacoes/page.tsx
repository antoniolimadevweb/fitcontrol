"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "../Sidebar";
import { criarClienteNavegador } from "../lib/supabase";
import { dataBR, fmt, iniciais, type StatusAluno } from "../lib/alunos";

type AlunoLinha = { id: string; nome: string; status: StatusAluno };
type Av = { id: string; student_id: string; data: string; peso_kg: number | null; gordura_pct: number | null; massa_muscular_kg: number | null };

const DIAS_ALERTA = 30;

export default function Avaliacoes() {
  const [alunos, setAlunos] = useState<AlunoLinha[]>([]);
  const [avaliacoes, setAvaliacoes] = useState<Av[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = criarClienteNavegador();
      const [al, av] = await Promise.all([
        supabase.from("students").select("id,nome,status").order("nome"),
        supabase
          .from("assessments")
          .select("id,student_id,data,peso_kg,gordura_pct,massa_muscular_kg")
          .order("data", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(500),
      ]);
      if (al.error || av.error) setErro("Não foi possível carregar os dados.");
      setAlunos((al.data ?? []) as AlunoLinha[]);
      setAvaliacoes((av.data ?? []) as Av[]);
      setCarregando(false);
    })();
  }, []);

  const nomes = new Map(alunos.map((a) => [a.id, a.nome]));
  const ultima = new Map<string, string>();
  for (const a of avaliacoes) {
    const atual = ultima.get(a.student_id);
    if (!atual || a.data > atual) ultima.set(a.student_id, a.data);
  }
  const diasDesde = (iso: string) => Math.floor((Date.now() - new Date(`${iso}T00:00:00`).getTime()) / 86400000);

  const precisam = alunos
    .filter((a) => a.status !== "inativo")
    .map((a) => ({ aluno: a, data: ultima.get(a.id) ?? null }))
    .filter((x) => x.data === null || diasDesde(x.data) > DIAS_ALERTA)
    .sort((x, y) => (x.data ?? "").localeCompare(y.data ?? ""));

  return (
    <div className="app">
      <Sidebar />
      <main>
        <div className="top">
          <div>
            <h1>Avaliações</h1>
            <p>Acompanhe quem está em dia e quem precisa de uma nova avaliação.</p>
          </div>
        </div>

        {carregando && <p className="sub">Carregando...</p>}
        {erro && <p className="msg erro" role="alert">{erro}</p>}

        {!carregando && !erro && (
          <>
            <section className="card" style={{ marginBottom: 16 }}>
              <h2>Precisam de avaliação</h2>
              <p className="sub">Alunos ativos sem avaliação há mais de {DIAS_ALERTA} dias, ou que nunca foram avaliados</p>
              <ul className="list">
                {precisam.length === 0 && <li className="empty">Todos os alunos ativos estão com a avaliação em dia.</li>}
                {precisam.map(({ aluno, data }) => (
                  <li key={aluno.id}>
                    <div className="av">{iniciais(aluno.nome)}</div>
                    <div className="who">
                      <b>{aluno.nome}</b>
                      <small style={{ color: "var(--muted)" }}>
                        {data ? `Última avaliação há ${diasDesde(data)} dias (${dataBR(data)})` : "Nunca foi avaliado"}
                      </small>
                    </div>
                    <Link className="ghost" href={`/alunos/${aluno.id}`}>Avaliar</Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card">
              <h2>Últimas avaliações</h2>
              <p className="sub">Registros mais recentes de todos os alunos</p>
              {avaliacoes.length === 0 ? (
                <p className="empty">Nenhuma avaliação registrada ainda.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="tbl">
                    <thead>
                      <tr><th>Data</th><th>Aluno</th><th>Peso</th><th>Gordura</th><th>Massa muscular</th></tr>
                    </thead>
                    <tbody>
                      {avaliacoes.slice(0, 30).map((a) => (
                        <tr key={a.id}>
                          <td>{dataBR(a.data)}</td>
                          <td><Link href={`/alunos/${a.student_id}`} style={{ color: "var(--accent)", textDecoration: "none" }}>{nomes.get(a.student_id) ?? "Aluno"}</Link></td>
                          <td>{a.peso_kg == null ? "—" : `${fmt(a.peso_kg)} kg`}</td>
                          <td>{a.gordura_pct == null ? "—" : `${fmt(a.gordura_pct)}%`}</td>
                          <td>{a.massa_muscular_kg == null ? "—" : `${fmt(a.massa_muscular_kg)} kg`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
