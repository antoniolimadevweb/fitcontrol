"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "../Sidebar";
import { criarClienteNavegador } from "../lib/supabase";
import { STATUS, fmt, iniciais, type StatusAluno } from "../lib/alunos";

type AlunoLinha = { id: string; nome: string; status: StatusAluno };
type Av = { student_id: string; data: string; peso_kg: number | null; gordura_pct: number | null; massa_muscular_kg: number | null };
type Campo = "peso_kg" | "gordura_pct" | "massa_muscular_kg";

const COLUNAS: { campo: Campo; rotulo: string; unidade: string }[] = [
  { campo: "peso_kg", rotulo: "Peso", unidade: "kg" },
  { campo: "gordura_pct", rotulo: "Gordura corporal", unidade: "%" },
  { campo: "massa_muscular_kg", rotulo: "Massa muscular", unidade: "kg" },
];

function variacao(avs: Av[], campo: Campo) {
  const v = avs.filter((a) => a[campo] != null).map((a) => Number(a[campo]));
  if (v.length < 2) return null;
  return { de: v[0], para: v[v.length - 1], dif: v[v.length - 1] - v[0] };
}

export default function Evolucao() {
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
          .select("student_id,data,peso_kg,gordura_pct,massa_muscular_kg")
          .order("data", { ascending: true })
          .order("created_at", { ascending: true }),
      ]);
      if (al.error || av.error) setErro("Não foi possível carregar os dados.");
      setAlunos((al.data ?? []) as AlunoLinha[]);
      setAvaliacoes((av.data ?? []) as Av[]);
      setCarregando(false);
    })();
  }, []);

  return (
    <div className="app">
      <Sidebar />
      <main>
        <div className="top">
          <div>
            <h1>Evolução</h1>
            <p>Compare o ponto de partida e o resultado mais recente de cada aluno.</p>
          </div>
        </div>

        <section className="card">
          {carregando && <p className="empty">Carregando...</p>}
          {erro && <p className="empty">{erro}</p>}
          {!carregando && !erro && alunos.length === 0 && (
            <p className="empty">Cadastre alunos e registre avaliações para ver a evolução aqui.</p>
          )}
          {!carregando && alunos.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Aluno</th>
                    {COLUNAS.map((c) => <th key={c.campo}>{c.rotulo}</th>)}
                    <th>Avaliações</th>
                  </tr>
                </thead>
                <tbody>
                  {alunos.map((a) => {
                    const avs = avaliacoes.filter((x) => x.student_id === a.id);
                    return (
                      <tr key={a.id}>
                        <td>
                          <Link href={`/alunos/${a.id}`} style={{ display: "flex", alignItems: "center", gap: 10, color: "inherit", textDecoration: "none" }}>
                            <span className="av">{iniciais(a.nome)}</span>
                            <span>
                              <b>{a.nome}</b>
                              <br />
                              <span className={`st ${STATUS[a.status].cor}`}>{STATUS[a.status].rotulo}</span>
                            </span>
                          </Link>
                        </td>
                        {COLUNAS.map((c) => {
                          const v = variacao(avs, c.campo);
                          if (!v) return <td key={c.campo} style={{ color: "var(--muted)" }}>—</td>;
                          const sinal = v.dif > 0 ? "+" : v.dif < 0 ? "−" : "";
                          return (
                            <td key={c.campo}>
                              <b>{sinal}{fmt(Math.abs(v.dif))} {c.unidade}</b>
                              <br />
                              <small style={{ color: "var(--muted)" }}>de {fmt(v.de)} para {fmt(v.para)}</small>
                            </td>
                          );
                        })}
                        <td>{avs.length}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!carregando && alunos.length > 0 && avaliacoes.length === 0 && (
            <p className="sub" style={{ marginTop: 12 }}>Registre ao menos duas avaliações por aluno para ver a variação.</p>
          )}
        </section>
      </main>
    </div>
  );
}
