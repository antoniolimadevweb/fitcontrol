"use client";

import { useState } from "react";

type Filtro = "todos" | "ativo" | "inativo";

const NAV = [
  { t: "Dashboard", d: "M3 11l9-8 9 8M5 10v10h14V10" },
  { t: "Alunos", d: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" },
  { t: "Treinos", d: "M4 9v6M7.5 6v12M20 9v6M16.5 6v12M7.5 12h9" },
  { t: "Evolução", d: "M3 17l6-6 4 4 8-8M15 7h6v6" },
  { t: "Avaliações", d: "M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 8h8M8 12h8M8 16h5" },
];

const ALUNOS = [
  { n: "Ana Souza", i: "AS", s: "Em acompanhamento", t: "ativo", c: "" },
  { n: "Carlos Mendes", i: "CM", s: "Em acompanhamento", t: "ativo", c: "" },
  { n: "Juliana Costa", i: "JC", s: "Em avaliação", t: "ativo", c: "aval" },
  { n: "Rafael Lima", i: "RL", s: "Inativo desde outubro", t: "inativo", c: "off" },
];

const AVALIACOES = [
  { n: "Ana Souza", i: "AS", d: "05/12/2026" },
  { n: "Carlos Mendes", i: "CM", d: "10/12/2026" },
  { n: "Juliana Costa", i: "JC", d: "15/12/2026" },
];

const KPIS = [
  { v: "28", l: "Alunos ativos", d: NAV[1].d },
  { v: "4", l: "Avaliações pendentes", d: NAV[4].d },
  { v: "52", l: "Treinos realizados", d: NAV[2].d },
];

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
const PONTOS: [number, number][] = [
  [60, 160], [160, 138], [260, 96], [360, 74], [460, 62], [520, 38],
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Home() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const lista = ALUNOS.filter((a) => filtro === "todos" || a.t === filtro);
  const linha = PONTOS.map((p) => p.join(",")).join(" ");

  return (
    <div className="app">
      <aside className="side">
        <div className="logo">
          <svg viewBox="0 0 32 32" fill="none" stroke="#35D995" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M5 11v10M9 8v16M27 11v10M23 8v16M9 16h14" />
          </svg>
          <span>Fit<b>Control</b></span>
        </div>
        <nav className="nav" aria-label="Principal">
          {NAV.map((n) => (
            <a key={n.t} href="#" aria-current={n.t === "Dashboard" ? "page" : undefined}>
              <Icon d={n.d} />
              {n.t}
            </a>
          ))}
        </nav>
        <div className="me">
          <div className="av">PT</div>
          <div><b>Personal Trainer</b><small>Minha conta</small></div>
        </div>
      </aside>

      <main>
        <div className="top">
          <div>
            <h1>Olá, Personal!</h1>
            <p>Aqui está um resumo da sua rotina.</p>
          </div>
          <select aria-label="Período" defaultValue="30">
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
            <option value="365">Este ano</option>
          </select>
        </div>

        <section className="kpis" aria-label="Resumo">
          {KPIS.map((k) => (
            <div className="card kpi" key={k.l}>
              <div className="ico"><Icon d={k.d} /></div>
              <div><strong>{k.v}</strong><span>{k.l}</span></div>
            </div>
          ))}
        </section>

        <section className="row">
          <div className="card">
            <h2>Evolução dos alunos</h2>
            <p className="sub">Índice médio de progresso, de janeiro a junho</p>
            <svg className="chart" viewBox="0 0 560 230" role="img" aria-label="Gráfico de linha: o índice de evolução sobe de 48 em janeiro para 90 em junho, com alta de 12% no último mês">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#35D995" stopOpacity=".28" />
                  <stop offset="1" stopColor="#35D995" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M40 20H540M40 70H540M40 120H540M40 170H540" stroke="#2A332E" />
              <text x="8" y="24">100</text><text x="14" y="74">80</text>
              <text x="14" y="124">60</text><text x="14" y="174">40</text>
              <path d={`M${PONTOS.map((p) => p.join(" ")).join(" L")} L520 190 L60 190Z`} fill="url(#g)" />
              <polyline points={linha} fill="none" stroke="#35D995" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              {PONTOS.map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="4" fill="#101312" stroke="#35D995" strokeWidth="2.5" />
              ))}
              <rect x="488" y="4" width="48" height="22" rx="6" fill="#35D995" />
              <text x="512" y="19" textAnchor="middle" style={{ fill: "#07130D", fontWeight: 700 }}>+12%</text>
              {MESES.map((m, i) => (
                <text key={m} x={PONTOS[i][0]} y="214" textAnchor="middle">{m}</text>
              ))}
            </svg>
          </div>

          <div className="card">
            <h2>Próximas avaliações</h2>
            <p className="sub">Os 3 acompanhamentos mais próximos</p>
            <ul className="list">
              {AVALIACOES.map((a) => (
                <li key={a.n}>
                  <div className="av">{a.i}</div>
                  <div className="who"><b>{a.n}</b></div>
                  <span className="date">{a.d}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card">
          <div className="head">
            <h2>Meus alunos</h2>
            <button className="btn" type="button">+ Novo aluno</button>
          </div>
          <div className="tabs" role="group" aria-label="Filtrar alunos">
            {(["todos", "ativo", "inativo"] as Filtro[]).map((f) => (
              <button key={f} type="button" className="tab" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
                {f === "todos" ? "Todos" : f === "ativo" ? "Ativos" : "Inativos"}
              </button>
            ))}
          </div>
          <ul className="list">
            {lista.length === 0 && (
              <li className="empty">Nenhum aluno nesta lista. Use “Novo aluno” para cadastrar.</li>
            )}
            {lista.map((a) => (
              <li key={a.n}>
                <div className="av">{a.i}</div>
                <div className="who">
                  <b>{a.n}</b>
                  <span className={`st ${a.c}`}>{a.s}</span>
                </div>
                <button className="ghost" type="button">Ver perfil</button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
