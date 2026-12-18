"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "./Shell";
import Avatar from "../Avatar";
import { useAluno, type DadosAluno } from "./useAluno";
import { dataLocal, diasDaSemana } from "../lib/aluno";
import { dataBR } from "../lib/alunos";
import { duracaoTexto } from "../lib/esforco";

const SIGLAS = ["S", "T", "Q", "Q", "S", "S", "D"];
const TILES = [
  { t: "Treinos", href: "/aluno/treinos", d: "M4 9v6M7.5 6v12M20 9v6M16.5 6v12M7.5 12h9" },
  { t: "Progresso", href: "/aluno/progresso", d: "M3 17l6-6 4 4 8-8M15 7h6v6" },
  { t: "Meu peso", href: "/aluno/progresso", d: "M12 3a4 4 0 100 8 4 4 0 000-8zM5 21l2-9h10l2 9z" },
  { t: "Avaliações", href: "/aluno/avaliacoes", d: "M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 8h8M8 12h8M8 16h5" },
];

function Inicio({ dados, alunoId, nome }: { dados: DadosAluno; alunoId: string; nome: string }) {
  const [emAndamento, setEmAndamento] = useState(false);

  useEffect(() => {
    try {
      setEmAndamento(localStorage.getItem(`tj-treino-ativo-${alunoId}`) !== null);
    } catch {
      // sem armazenamento
    }
  }, [alunoId]);

  const semana = diasDaSemana();
  const hoje = dataLocal(Date.now());
  const feitos = new Set(dados.registros.map((r) => r.data));
  const ultimo = dados.registros[0];

  return (
    <>
      <h1>Olá, {nome.split(" ")[0]}!</h1>
      <p className="sub">Acompanhe seus treinos e sua evolução.</p>

      {dados.personal && (
        <section className="card foto-perfil" style={{ marginBottom: 16 }}>
          <Avatar uid={dados.personal.id} nome={dados.personal.nome || "Personal"} className="av lg" />
          <div>
            <p className="sub" style={{ margin: 0 }}>Seu personal</p>
            <b>{dados.personal.nome || "Personal Trainer"}</b>
          </div>
        </section>
      )}

      {emAndamento && (
        <Link href="/aluno/treinos" className="tile" style={{ marginBottom: 16, borderColor: "var(--accent)" }}>
          Treino em andamento. Toque para continuar.
        </Link>
      )}

      <section className="card" style={{ marginBottom: 16 }}>
        <h2>Frequência da semana</h2>
        <p className="sub">
          {ultimo
            ? `Último treino: ${dataBR(ultimo.data)}${ultimo.duracao_s ? ` (${duracaoTexto(ultimo.duracao_s)})` : ""}`
            : "Você ainda não registrou nenhum treino."}
        </p>
        <div className="semana">
          {semana.map((dia, i) => (
            <div className="dia" key={dia} data-feito={feitos.has(dia)} data-hoje={dia === hoje}>
              <i>{feitos.has(dia) ? "✓" : ""}</i>
              {SIGLAS[i]}
            </div>
          ))}
        </div>
      </section>

      <div className="tiles">
        {TILES.map((x) => (
          <Link key={x.t} href={x.href} className="tile">
            <span className="ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={x.d} />
              </svg>
            </span>
            {x.t}
          </Link>
        ))}
      </div>
    </>
  );
}

export default function PaginaInicio() {
  const d = useAluno();
  return <Shell dados={d}>{d.aluno && <Inicio dados={d} alunoId={d.aluno.id} nome={d.aluno.nome} />}</Shell>;
}
