// Escala de esforço que o aluno escolhe ao terminar o treino.
export const ESFORCO = [
  { valor: 1, rotulo: "Muito leve" },
  { valor: 2, rotulo: "Leve" },
  { valor: 3, rotulo: "Moderada" },
  { valor: 4, rotulo: "Pouco intensa" },
  { valor: 5, rotulo: "Intensa" },
  { valor: 6, rotulo: "Muito intensa" },
  { valor: 7, rotulo: "Muito, muito intensa" },
  { valor: 8, rotulo: "Exaustão máxima" },
];

export const rotuloEsforco = (valor: number | null | undefined) =>
  ESFORCO.find((e) => e.valor === valor)?.rotulo ?? null;

// 2880 segundos viram "48 min"; 3900 viram "1 h 05 min".
export function duracaoTexto(seg: number | null | undefined): string | null {
  if (seg == null) return null;
  if (seg < 60) return "menos de 1 min";
  const total = Math.round(seg / 60);
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} h ${String(m).padStart(2, "0")} min` : `${h} h`;
}

// Relógio do treino em andamento: 05:07 ou 1:05:07.
export function relogio(seg: number) {
  const s = Math.max(0, Math.floor(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const dois = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${dois(m)}:${dois(s % 60)}` : `${dois(m)}:${dois(s % 60)}`;
}
