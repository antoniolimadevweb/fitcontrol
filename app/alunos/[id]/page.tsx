"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Sidebar from "../../Sidebar";
import { ALUNOS } from "../dados";

const MESES = ["Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const METRICAS = {
  peso: { rotulo: "Peso", unidade: "kg" },
  gordura: { rotulo: "Gordura corporal", unidade: "%" },
  massa: { rotulo: "Massa muscular", unidade: "kg" },
} as const;
type Metrica = keyof typeof METRICAS;

const fmt = (n: number) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Grafico({ valores, rotulo, unidade }: { valores: number[]; rotulo: string; unidade: string }) {
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const folga = (max - min || 1) * 0.3;
  const lo = min - folga;
  const hi = max + folga;
  const x = (i: number) => 60 + (i * 460) / (valores.length - 1);
  const y = (v: number) => 180 - ((v - lo) / (hi - lo)) * 150;
  const pts = valores.map((v, i) => [x(i), y(v)] as [number, number]);
  const ultimo = pts[pts.length - 1];
  const area = `M${pts.map((p) => p.join(" ")).join(" L")} L${ultimo[0]} 190 L60 190Z`;

  return (
    <svg
      className="chart" viewBox="0 0 560 230" role="img"
      aria-label={`Gráfico de linha de ${rotulo}: de ${fmt(valores[0])} ${unidade} em julho para ${fmt(valores[valores.length - 1])} ${unidade} em dezembro`}
    >
      <defs>
        <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35D995" stopOpacity=".28" />
          <stop offset="1" stopColor="#35D995" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <path d={`M40 ${30 + 50 * k}H540`} stroke="#2A332E" />
          <text x="4" y={34 + 50 * k}>{fmt(hi - ((hi - lo) * k) / 3)}</text>
        </g>
      ))}
      <path d={area} fill="url(#gp)" />
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#35D995" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="4" fill="#101312" stroke="#35D995" strokeWidth="2.5" />
      ))}
      <rect x={ultimo[0] - 40} y={ultimo[1] - 34} width="80" height="22" rx="6" fill="#35D995" />
      <text x={ultimo[0]} y={ultimo[1] - 19} textAnchor="middle" style={{ fill: "#07130D", fontWeight: 700 }}>
        {fmt(valores[valores.length - 1])} {unidade}
      </text>
      {MESES.map((m, i) => (
        <text key={m} x={x(i)} y="214" textAnchor="middle">{m}</text>
      ))}
    </svg>
  );
}

function PerfilConteudo() {
  const { id } = useParams<{ id: string }>();
  const [metrica, setMetrica] = useState<Metrica>("peso");
  const aluno = ALUNOS.find((a) => a.id === id);

  if (!aluno) {
    return (
      <div className="app">
        <Sidebar />
        <main>
          <h1>Aluno não encontrado</h1>
          <p className="sub">Esse perfil não existe ou foi removido.</p>
          <Link className="btn" href="/">Voltar ao dashboard</Link>
        </main>
      </div>
    );
  }

  const valores = aluno[metrica];
  const { rotulo, unidade } = METRICAS[metrica];
  const variacao = valores[valores.length - 1] - valores[0];
  const sinal = variacao > 0 ? "+" : variacao < 0 ? "−" : "";

  return (
    <div className="app">
      <Sidebar />
      <main>
        <nav className="tabs" aria-label="Alunos" style={{ marginBottom: 18, flexWrap: "wrap" }}>
          {ALUNOS.map((a) => (
            <Link key={a.id} href={`/alunos/${a.id}`} className="tab" aria-current={a.id === id ? "page" : undefined} aria-pressed={a.id === id}>
              {a.nome}
            </Link>
          ))}
        </nav>

        <section className="card perfil-head">
          <div className="av lg">{aluno.iniciais}</div>
          <div className="perfil-info">
            <h1>{aluno.nome}</h1>
            <span className={`st ${aluno.cor}`}>{aluno.status}</span>
            <p className="sub" style={{ margin: "6px 0 0" }}>
              Objetivo: {aluno.objetivo} · Contato: {aluno.contato}
            </p>
          </div>
          <div className="actions">
            <button className="btn sec" type="button">Editar aluno</button>
            <button className="btn" type="button">Nova avaliação</button>
          </div>
        </section>

        <section className="stats" aria-label="Indicadores atuais">
          <div className="card stat"><span>Peso atual</span><strong>{fmt(aluno.peso[5])} kg</strong></div>
          <div className="card stat"><span>Gordura corporal</span><strong>{fmt(aluno.gordura[5])}%</strong></div>
          <div className="card stat"><span>Massa muscular</span><strong>{fmt(aluno.massa[5])} kg</strong></div>
          <div className="card stat"><span>Altura</span><strong>{aluno.altura.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} m</strong></div>
        </section>

        <section className="card" style={{ marginBottom: 16 }}>
          <div className="head">
            <div>
              <h2>Evolução</h2>
              <p className="sub" style={{ margin: 0 }}>
                {rotulo}: {sinal}{fmt(Math.abs(variacao))} {unidade} desde julho
              </p>
            </div>
            <div className="tabs" role="group" aria-label="Escolher indicador" style={{ marginBottom: 0 }}>
              {(Object.keys(METRICAS) as Metrica[]).map((k) => (
                <button key={k} type="button" className="tab" aria-pressed={metrica === k} onClick={() => setMetrica(k)}>
                  {METRICAS[k].rotulo}
                </button>
              ))}
            </div>
          </div>
          <Grafico valores={valores} rotulo={rotulo} unidade={unidade} />
        </section>

        <div className="row">
          <section className="card">
            <h2>Histórico de avaliações</h2>
            <p className="sub">Registros mensais, do mais recente ao mais antigo</p>
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr><th>Mês</th><th>Peso</th><th>Gordura</th><th>Massa muscular</th></tr>
                </thead>
                <tbody>
                  {[5, 4, 3, 2, 1, 0].map((i) => (
                    <tr key={MESES[i]}>
                      <td>{MESES[i]}/2026</td>
                      <td>{fmt(aluno.peso[i])} kg</td>
                      <td>{fmt(aluno.gordura[i])}%</td>
                      <td>{fmt(aluno.massa[i])} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Treino atual</h2>
            <p className="sub">{aluno.treino}</p>
            <Link className="btn sec" href="/treinos">Abrir ficha</Link>
            <h2 style={{ marginTop: 22 }}>Próxima avaliação</h2>
            <p className="sub">{aluno.proxima}</p>
            <h2>Observações</h2>
            <p className="sub" style={{ marginBottom: 0 }}>{aluno.obs}</p>
          </section>
        </div>
      </main>
    </div>
  );
}

// O Next.js exige que telas que leem o endereço (useParams) fiquem dentro de um Suspense.
export default function PerfilAluno() {
  return (
    <Suspense fallback={<main className="login"><p className="sub">Carregando...</p></main>}>
      <PerfilConteudo />
    </Suspense>
  );
}
