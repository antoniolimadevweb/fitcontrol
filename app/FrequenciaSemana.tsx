const SIGLAS = ["S", "T", "Q", "Q", "S", "S", "D"];
const NOMES = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

// Sete bolinhas, de segunda a domingo, marcadas nos dias em que houve treino.
export default function FrequenciaSemana({
  dias, feitos, hoje, mini = false,
}: { dias: string[]; feitos: Set<string>; hoje: string; mini?: boolean }) {
  const treinados = dias.map((d, i) => (feitos.has(d) ? NOMES[i] : null)).filter(Boolean);
  return (
    <div
      className={`semana${mini ? " mini" : ""}`}
      role="img"
      aria-label={treinados.length ? `Treinou em: ${treinados.join(", ")}` : "Nenhum treino nesta semana"}
    >
      {dias.map((dia, i) => (
        <div className="dia" key={dia} data-feito={feitos.has(dia)} data-hoje={dia === hoje}>
          <i>{feitos.has(dia) ? "✓" : ""}</i>
          {SIGLAS[i]}
        </div>
      ))}
    </div>
  );
}
