import { fmt } from "../lib/alunos";

export type Ponto = { rotulo: string; valor: number };

export default function Grafico({ pontos, rotulo, unidade }: { pontos: Ponto[]; rotulo: string; unidade: string }) {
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
