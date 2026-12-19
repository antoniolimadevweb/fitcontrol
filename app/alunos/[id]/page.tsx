"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "../../Sidebar";
import VideoExercicio from "../../VideoExercicio";
import Avatar from "../../Avatar";
import FrequenciaSemana from "../../FrequenciaSemana";
import { dataLocal, diasDaSemana } from "../../lib/aluno";
import { duracaoTexto, rotuloEsforco } from "../../lib/esforco";
import { criarClienteNavegador } from "../../lib/supabase";
import { STATUS, dataBR, fmt, hoje, iniciais, paraNumero, type Aluno, type Avaliacao, type StatusAluno } from "../../lib/alunos";

const METRICAS = {
  peso: { rotulo: "Peso", unidade: "kg", campo: "peso_kg" },
  gordura: { rotulo: "Gordura corporal", unidade: "%", campo: "gordura_pct" },
  massa: { rotulo: "Massa muscular", unidade: "kg", campo: "massa_muscular_kg" },
} as const;
type Metrica = keyof typeof METRICAS;
type Campo = (typeof METRICAS)[Metrica]["campo"];
type Ponto = { rotulo: string; valor: number };
type Registro = { id: string; data: string; observacao: string | null; workout_id: string | null; duracao_s: number | null; esforco: number | null; cargas: { nome: string; kg: number }[] | null };
type Treino = {
  id: string;
  nome: string;
  dia_semana: string | null;
  orientacoes: string | null;
  workout_exercises: { id: string; ordem: number; nome: string; series: number | null; repeticoes: number | null; carga_kg: number | null; descanso_s: number | null; video_slug: string | null; video_path: string | null }[];
};

function Grafico({ pontos, rotulo, unidade }: { pontos: Ponto[]; rotulo: string; unidade: string }) {
  const valores = pontos.map((p) => p.valor);
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const folga = (max - min || 1) * 0.3;
  const lo = min - folga;
  const hi = max + folga;
  const x = (i: number) => 60 + (i * 460) / (pontos.length - 1);
  const y = (v: number) => 180 - ((v - lo) / (hi - lo)) * 150;
  const xy = valores.map((v, i) => [x(i), y(v)] as [number, number]);
  const ultimo = xy[xy.length - 1];
  const area = `M${xy.map((p) => p.join(" ")).join(" L")} L${ultimo[0]} 190 L60 190Z`;

  return (
    <svg
      className="chart" viewBox="0 0 560 230" role="img"
      aria-label={`Gráfico de linha de ${rotulo}: de ${fmt(valores[0])} ${unidade} em ${pontos[0].rotulo} para ${fmt(valores[valores.length - 1])} ${unidade} em ${pontos[pontos.length - 1].rotulo}`}
    >
      <defs>
        <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent)" }} stopOpacity=".28" />
          <stop offset="1" style={{ stopColor: "var(--accent)" }} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <path d={`M40 ${30 + 50 * k}H540`} style={{ stroke: "var(--line)" }} />
          <text x="4" y={34 + 50 * k}>{fmt(hi - ((hi - lo) * k) / 3)}</text>
        </g>
      ))}
      <path d={area} fill="url(#gp)" />
      <polyline points={xy.map((p) => p.join(",")).join(" ")} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {xy.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="4" style={{ fill: "var(--bg)", stroke: "var(--accent)" }} strokeWidth="2.5" />
      ))}
      <rect x={ultimo[0] - 40} y={ultimo[1] - 34} width="80" height="22" rx="6" style={{ fill: "var(--accent)" }} />
      <text x={ultimo[0]} y={ultimo[1] - 19} textAnchor="middle" style={{ fill: "var(--on-accent)", fontWeight: 700 }}>
        {fmt(valores[valores.length - 1])} {unidade}
      </text>
      {pontos.map((p, i) => (
        <text key={i} x={x(i)} y="214" textAnchor="middle">{p.rotulo}</text>
      ))}
    </svg>
  );
}

function PerfilConteudo() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [pesos, setPesos] = useState<{ data: string; peso_kg: number }[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [metrica, setMetrica] = useState<Metrica>("peso");
  const [data, setData] = useState("");
  const [peso, setPeso] = useState("");
  const [gordura, setGordura] = useState("");
  const [massa, setMassa] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [editando, setEditando] = useState(false);
  const [eNome, setENome] = useState("");
  const [eContato, setEContato] = useState("");
  const [eObjetivo, setEObjetivo] = useState("");
  const [eAltura, setEAltura] = useState("");
  const [eStatus, setEStatus] = useState<StatusAluno>("em_acompanhamento");
  const [eObs, setEObs] = useState("");
  const [eConsent, setEConsent] = useState(false);
  const [eMeta, setEMeta] = useState("");
  const [erroEd, setErroEd] = useState("");
  const [salvandoEd, setSalvandoEd] = useState(false);
  const [confirmaAluno, setConfirmaAluno] = useState(false);
  const [confirmaAval, setConfirmaAval] = useState("");
  const [erroConvite, setErroConvite] = useState("");

  async function carregar() {
    const supabase = criarClienteNavegador();
    const [al, av, tr, lg, pw] = await Promise.all([
      supabase.from("students").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("assessments")
        .select("id,data,peso_kg,gordura_pct,massa_muscular_kg")
        .eq("student_id", id)
        .order("data", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("workouts")
        .select("id,nome,dia_semana,orientacoes,workout_exercises(id,ordem,nome,series,repeticoes,carga_kg,descanso_s,video_slug,video_path)")
        .eq("student_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("workout_logs")
        .select("id,data,observacao,workout_id,duracao_s,esforco,cargas")
        .eq("student_id", id)
        .order("data", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(60),
      supabase
        .from("student_weights")
        .select("data,peso_kg")
        .eq("student_id", id)
        .order("data", { ascending: true }),
    ]);
    setAluno(al.error ? null : (al.data as Aluno | null));
    setAvaliacoes(av.error ? [] : ((av.data ?? []) as Avaliacao[]));
    setTreinos(tr.error ? [] : ((tr.data ?? []) as Treino[]));
    setRegistros(lg.error ? [] : ((lg.data ?? []) as Registro[]));
    setPesos(pw.error ? [] : ((pw.data ?? []) as { data: string; peso_kg: number }[]));
    setCarregando(false);
  }

  useEffect(() => {
    setData(hoje());
    carregar();
  }, [id]);

  async function salvarAvaliacao(e: FormEvent) {
    e.preventDefault();
    setErro("");
    const p = paraNumero(peso);
    const g = paraNumero(gordura);
    const m = paraNumero(massa);
    if ([p, g, m].some((v) => v !== null && Number.isNaN(v))) {
      setErro("Use apenas números, por exemplo 68,5.");
      return;
    }
    if (p === null && g === null && m === null) {
      setErro("Preencha pelo menos um indicador.");
      return;
    }
    if ((p !== null && (p <= 0 || p > 500)) || (g !== null && (g < 0 || g > 100)) || (m !== null && (m <= 0 || m > 300))) {
      setErro("Confira os valores informados.");
      return;
    }
    setSalvando(true);
    const { error } = await criarClienteNavegador().from("assessments").insert({
      student_id: id,
      data: data || hoje(),
      peso_kg: p,
      gordura_pct: g,
      massa_muscular_kg: m,
    });
    setSalvando(false);
    if (error) {
      setErro("Não foi possível salvar. Tente novamente.");
      return;
    }
    setPeso(""); setGordura(""); setMassa("");
    await carregar();
  }

  async function gerarConvite() {
    setErroConvite("");
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const codigo = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const { error } = await criarClienteNavegador().from("students").update({ codigo_convite: codigo }).eq("id", id);
    if (error) {
      setErroConvite("Não foi possível gerar o convite. Tente novamente.");
      return;
    }
    await carregar();
  }

  function abrirEdicao() {
    if (!aluno) return;
    setENome(aluno.nome);
    setEContato(aluno.contato ?? "");
    setEObjetivo(aluno.objetivo ?? "");
    setEAltura(aluno.altura_m == null ? "" : String(aluno.altura_m).replace(".", ","));
    setEStatus(aluno.status);
    setEObs(aluno.observacoes ?? "");
    setEConsent(false);
    setEMeta(aluno.meta_semanal ? String(aluno.meta_semanal) : "");
    setErroEd("");
    setConfirmaAluno(false);
    setEditando(true);
  }

  async function salvarEdicao(e: FormEvent) {
    e.preventDefault();
    setErroEd("");
    const alturaNum = paraNumero(eAltura);
    if (!eNome.trim()) {
      setErroEd("O nome é obrigatório.");
      return;
    }
    if (alturaNum !== null && (Number.isNaN(alturaNum) || alturaNum < 0.5 || alturaNum > 2.5)) {
      setErroEd("Informe a altura em metros, por exemplo 1,65.");
      return;
    }
    setSalvandoEd(true);
    const { error } = await criarClienteNavegador()
      .from("students")
      .update({
        nome: eNome.trim(),
        contato: eContato.trim() || null,
        objetivo: eObjetivo.trim() || null,
        altura_m: alturaNum,
        status: eStatus,
        observacoes: eObs.trim() || null,
        meta_semanal: eMeta ? Number(eMeta) : null,
        ...(eConsent && !aluno?.consentimento_em ? { consentimento_em: new Date().toISOString() } : {}),
      })
      .eq("id", id);
    setSalvandoEd(false);
    if (error) {
      setErroEd("Não foi possível salvar. Tente novamente.");
      return;
    }
    setEditando(false);
    await carregar();
  }

  async function excluirAluno() {
    if (!confirmaAluno) {
      setConfirmaAluno(true);
      return;
    }
    const { error } = await criarClienteNavegador().from("students").delete().eq("id", id);
    if (error) {
      setConfirmaAluno(false);
      setErroEd("Não foi possível excluir. Tente novamente.");
      return;
    }
    router.push("/alunos");
    router.refresh();
  }

  async function removerAvaliacao(avId: string) {
    if (confirmaAval !== avId) {
      setConfirmaAval(avId);
      return;
    }
    const { error } = await criarClienteNavegador().from("assessments").delete().eq("id", avId);
    setConfirmaAval("");
    if (!error) await carregar();
  }

  if (carregando) {
    return (
      <div className="app"><Sidebar /><main><p className="sub">Carregando...</p></main></div>
    );
  }

  if (!aluno) {
    return (
      <div className="app">
        <Sidebar />
        <main>
          <h1>Aluno não encontrado</h1>
          <p className="sub">Esse perfil não existe ou foi removido.</p>
          <Link className="btn" href="/alunos">Ver todos os alunos</Link>
        </main>
      </div>
    );
  }

  const serie = (campo: Campo): Ponto[] => {
    const itens = avaliacoes.filter((a) => a[campo] != null).map((a) => ({ data: a.data, valor: Number(a[campo]) }));
    if (campo === "peso_kg") itens.push(...pesos.map((p) => ({ data: p.data, valor: Number(p.peso_kg) })));
    return itens.sort((x, y) => x.data.localeCompare(y.data)).map((i) => ({ rotulo: dataBR(i.data).slice(0, 5), valor: i.valor }));
  };
  const ultimoValor = (campo: Campo) => {
    const s = serie(campo);
    return s.length ? s[s.length - 1].valor : null;
  };

  const { rotulo, unidade, campo } = METRICAS[metrica];
  const todos = serie(campo);
  const pontos = todos.slice(-8);
  const variacao = todos.length >= 2 ? todos[todos.length - 1].valor - todos[0].valor : 0;
  const sinal = variacao > 0 ? "+" : variacao < 0 ? "−" : "";
  const st = STATUS[aluno.status];
  const semanaAtual = diasDaSemana();
  const hojeIso = dataLocal(Date.now());
  const feitosSet = new Set(registros.map((r) => r.data));
  const treinosSemana = registros.filter((r) => semanaAtual.includes(r.data)).length;

  return (
    <div className="app">
      <Sidebar />
      <main>
        <section className="card perfil-head">
          <Avatar uid={aluno.user_id} nome={aluno.nome} className="av lg" />
          <div className="perfil-info">
            <h1>{aluno.nome}</h1>
            <span className={`st ${st.cor}`}>{st.rotulo}</span>
            <p className="sub" style={{ margin: "6px 0 0" }}>
              {aluno.objetivo ? `Objetivo: ${aluno.objetivo}` : "Objetivo não informado"}
              {aluno.contato ? ` · Contato: ${aluno.contato}` : ""}
            </p>
            {aluno.observacoes && <p className="sub" style={{ margin: "6px 0 0" }}>{aluno.observacoes}</p>}
            <p className="sub" style={{ margin: "6px 0 0" }}>
              {aluno.consentimento_em
                ? `Consentimento registrado em ${new Date(aluno.consentimento_em).toLocaleDateString("pt-BR")}`
                : "Consentimento do aluno ainda não registrado"}
            </p>
          </div>
          <div className="actions">
            <button className="btn sec" type="button" onClick={abrirEdicao}>Editar aluno</button>
            <Link className="btn sec" href="/alunos">Todos os alunos</Link>
          </div>
        </section>

        {editando && (
          <form className="card" onSubmit={salvarEdicao} style={{ marginBottom: 16 }}>
            <h2>Editar aluno</h2>
            <div className="formgrid" style={{ marginTop: 12 }}>
              <label className="f full">Nome
                <input className="in" value={eNome} onChange={(e) => setENome(e.target.value)} required maxLength={120} />
              </label>
              <label className="f">Contato (telefone ou e-mail)
                <input className="in" value={eContato} onChange={(e) => setEContato(e.target.value)} maxLength={120} />
              </label>
              <label className="f">Altura (m)
                <input className="in" inputMode="decimal" placeholder="1,65" value={eAltura} onChange={(e) => setEAltura(e.target.value)} />
              </label>
              <label className="f">Objetivo
                <input className="in" value={eObjetivo} onChange={(e) => setEObjetivo(e.target.value)} maxLength={160} />
              </label>
              <label className="f">Situação
                <select className="in" value={eStatus} onChange={(e) => setEStatus(e.target.value as StatusAluno)}>
                  {(Object.keys(STATUS) as StatusAluno[]).map((k) => (
                    <option key={k} value={k}>{STATUS[k].rotulo}</option>
                  ))}
                </select>
              </label>
              <label className="f">Meta semanal
                <select className="in" value={eMeta} onChange={(e) => setEMeta(e.target.value)}>
                  <option value="">Sem meta</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? "treino" : "treinos"} por semana</option>
                  ))}
                </select>
              </label>
              <label className="f full">Observações (o aluno poderá ver)
                <textarea className="in" value={eObs} onChange={(e) => setEObs(e.target.value)} maxLength={500} />
              </label>
            </div>
            {!aluno.consentimento_em && (
              <label className="check" style={{ marginTop: 14 }}>
                <input type="checkbox" checked={eConsent} onChange={(e) => setEConsent(e.target.checked)} />
                <span>Confirmo que o aluno foi informado e autorizou o registro dos seus dados, inclusive dados de saúde.</span>
              </label>
            )}
            {erroEd && <p className="msg erro" role="alert">{erroEd}</p>}
            {confirmaAluno && (
              <p className="msg erro" role="alert">
                Isso apaga também as avaliações e os treinos deste aluno e não dá para desfazer. Clique em “Confirmar exclusão” para continuar.
              </p>
            )}
            <div className="formacts">
              <button className="btn" type="submit" disabled={salvandoEd}>{salvandoEd ? "Salvando..." : "Salvar alterações"}</button>
              <button className="btn sec" type="button" onClick={() => { setEditando(false); setConfirmaAluno(false); }}>Cancelar</button>
              <button className="ghost danger" type="button" onClick={excluirAluno} style={{ marginLeft: "auto" }}>
                {confirmaAluno ? "Confirmar exclusão" : "Excluir aluno"}
              </button>
            </div>
          </form>
        )}

        <section className="stats" aria-label="Indicadores atuais">
          <div className="card stat"><span>Peso atual</span><strong>{ultimoValor("peso_kg") == null ? "—" : `${fmt(ultimoValor("peso_kg"))} kg`}</strong></div>
          <div className="card stat"><span>Gordura corporal</span><strong>{ultimoValor("gordura_pct") == null ? "—" : `${fmt(ultimoValor("gordura_pct"))}%`}</strong></div>
          <div className="card stat"><span>Massa muscular</span><strong>{ultimoValor("massa_muscular_kg") == null ? "—" : `${fmt(ultimoValor("massa_muscular_kg"))} kg`}</strong></div>
          <div className="card stat"><span>Altura</span><strong>{aluno.altura_m == null ? "—" : `${fmt(aluno.altura_m, 2)} m`}</strong></div>
        </section>

        <section className="card" style={{ marginBottom: 16 }}>
          <h2>Frequência da semana</h2>
          <p className="sub">
            {aluno.meta_semanal
              ? `${treinosSemana} de ${aluno.meta_semanal} ${aluno.meta_semanal === 1 ? "treino" : "treinos"} na meta desta semana`
              : `${treinosSemana} ${treinosSemana === 1 ? "treino" : "treinos"} nesta semana. Defina uma meta em “Editar aluno”.`}
          </p>
          <FrequenciaSemana dias={semanaAtual} feitos={feitosSet} hoje={hojeIso} />
        </section>

        <section className="card" style={{ marginBottom: 16 }}>
          <div className="head">
            <div>
              <h2>Acesso do aluno</h2>
              <p className="sub" style={{ margin: 0 }}>
                {aluno.user_id
                  ? "O aluno já tem acesso e pode ver treinos e evolução."
                  : aluno.codigo_convite
                    ? "Convite pendente. Passe o código abaixo ao aluno."
                    : "O aluno ainda não tem acesso ao painel dele."}
              </p>
            </div>
            {!aluno.user_id && (
              <button className="btn sec" type="button" onClick={gerarConvite}>
                {aluno.codigo_convite ? "Gerar novo código" : "Gerar convite"}
              </button>
            )}
          </div>
          {!aluno.user_id && aluno.codigo_convite && (
            <>
              <p className="codigo">{aluno.codigo_convite}</p>
              <p className="sub" style={{ margin: 0 }}>
                O aluno deve abrir {typeof window !== "undefined" ? window.location.origin : ""}/aluno/entrar, criar a conta e digitar este código.
              </p>
            </>
          )}
          {erroConvite && <p className="msg erro" role="alert">{erroConvite}</p>}
        </section>

        <section className="card" style={{ marginBottom: 16 }}>
          <div className="head">
            <div>
              <h2>Evolução</h2>
              <p className="sub" style={{ margin: 0 }}>
                {todos.length >= 2
                  ? `${rotulo}: ${sinal}${fmt(Math.abs(variacao))} ${unidade} desde a primeira avaliação`
                  : "Registre pelo menos duas avaliações para ver o gráfico."}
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
          {pontos.length >= 2 && <Grafico pontos={pontos} rotulo={rotulo} unidade={unidade} />}
        </section>

        <div className="row">
          <section className="card">
            <h2>Histórico de avaliações</h2>
            <p className="sub">Do registro mais recente ao mais antigo</p>
            {avaliacoes.length === 0 ? (
              <p className="empty">Nenhuma avaliação ainda. Use o formulário ao lado para registrar a primeira.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="tbl">
                  <thead>
                    <tr><th>Data</th><th>Peso</th><th>Gordura</th><th>Massa muscular</th><th></th></tr>
                  </thead>
                  <tbody>
                    {[...avaliacoes].reverse().map((a) => (
                      <tr key={a.id}>
                        <td>{dataBR(a.data)}</td>
                        <td>{a.peso_kg == null ? "—" : `${fmt(a.peso_kg)} kg`}</td>
                        <td>{a.gordura_pct == null ? "—" : `${fmt(a.gordura_pct)}%`}</td>
                        <td>{a.massa_muscular_kg == null ? "—" : `${fmt(a.massa_muscular_kg)} kg`}</td>
                        <td>
                          <button className="ghost" type="button" onClick={() => removerAvaliacao(a.id)}>
                            {confirmaAval === a.id ? "Confirmar" : "Remover"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <form className="card" onSubmit={salvarAvaliacao} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2>Nova avaliação</h2>
            <label className="f">Data
              <input className="in" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
            </label>
            <label className="f">Peso (kg)
              <input className="in" inputMode="decimal" placeholder="68,5" value={peso} onChange={(e) => setPeso(e.target.value)} />
            </label>
            <label className="f">Gordura corporal (%)
              <input className="in" inputMode="decimal" placeholder="20" value={gordura} onChange={(e) => setGordura(e.target.value)} />
            </label>
            <label className="f">Massa muscular (kg)
              <input className="in" inputMode="decimal" placeholder="49" value={massa} onChange={(e) => setMassa(e.target.value)} />
            </label>
            {erro && <p className="msg erro" role="alert">{erro}</p>}
            <button className="btn" type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar avaliação"}</button>
          </form>
        </div>

        <section className="card" style={{ marginTop: 16 }}>
          <div className="head">
            <div>
              <h2>Treinos</h2>
              <p className="sub" style={{ margin: 0 }}>Fichas salvas para este aluno</p>
            </div>
            <Link className="btn sec" href="/treinos">Montar treino</Link>
          </div>
          {treinos.length === 0 && <p className="empty">Nenhum treino salvo ainda.</p>}
          {treinos.map((t) => (
            <div className="ex" key={t.id}>
              <div className="ex-h">
                <b>{t.nome}{t.dia_semana && <small>{t.dia_semana}</small>}</b>
              </div>
              <ul className="list">
                {[...t.workout_exercises].sort((a, b) => a.ordem - b.ordem).map((e) => (
                  <li key={e.id} style={{ flexWrap: "wrap" }}>
                    <div className="who"><b>{e.nome}</b></div>
                    <span className="date">
                      {e.series ?? "—"} x {e.repeticoes ?? "—"}
                      {e.carga_kg != null ? ` · ${fmt(e.carga_kg)} kg` : ""}
                      {e.descanso_s != null ? ` · descanso ${e.descanso_s}s` : ""}
                    </span>
                    {(e.video_slug || e.video_path) && (
                      <div style={{ flexBasis: "100%", display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <VideoExercicio slug={e.video_slug} path={e.video_path} nome={e.nome} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {t.orientacoes && <p className="sub" style={{ margin: "10px 0 0" }}>{t.orientacoes}</p>}
            </div>
          ))}
        </section>

        <section className="card" style={{ marginTop: 16 }}>
          <div className="head">
            <div>
              <h2>Treinos realizados</h2>
              <p className="sub" style={{ margin: 0 }}>
                {aluno.user_id
                  ? `${registros.filter((r) => new Date(`${r.data}T00:00:00`) >= new Date(Date.now() - 30 * 86400000)).length} registros nos últimos 30 dias`
                  : "O aluno ainda não tem acesso ao painel, por isso não há registros."}
              </p>
            </div>
          </div>
          <ul className="list">
            {registros.length === 0 && <li className="empty">Nenhum treino registrado pelo aluno ainda.</li>}
            {registros.slice(0, 10).map((r) => (
              <li key={r.id}>
                <div className="who">
                  <b>{r.workout_id ? treinos.find((t) => t.id === r.workout_id)?.nome ?? "Treino" : "Treino livre"}</b>
                  {[duracaoTexto(r.duracao_s), rotuloEsforco(r.esforco), r.observacao].some(Boolean) && (
                    <small style={{ color: "var(--muted)" }}>
                      {[duracaoTexto(r.duracao_s), rotuloEsforco(r.esforco), r.observacao].filter(Boolean).join(" · ")}
                    </small>
                  )}
                  {r.cargas && r.cargas.length > 0 && (
                    <small style={{ display: "block", color: "var(--muted)" }}>
                      Cargas: {r.cargas.map((c) => `${c.nome} ${fmt(c.kg)} kg`).join(", ")}
                    </small>
                  )}
                </div>
                <span className="date">{dataBR(r.data)}</span>
              </li>
            ))}
          </ul>
        </section>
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
