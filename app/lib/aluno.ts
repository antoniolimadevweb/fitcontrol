export type Carga = { nome: string; kg: number };

export type ExercicioTreino = {
  id: string; ordem: number; nome: string; series: number | null; repeticoes: number | null;
  carga_kg: number | null; descanso_s: number | null; video_slug: string | null; video_path: string | null;
};

export type Treino = {
  id: string; nome: string; dia_semana: string | null; orientacoes: string | null;
  workout_exercises: ExercicioTreino[];
};

export type Registro = {
  id: string; data: string; observacao: string | null; workout_id: string | null;
  duracao_s: number | null; esforco: number | null; cargas: Carga[] | null;
};

export type PesoRegistro = { id: string; data: string; peso_kg: number };

// Data local no formato AAAA-MM-DD.
export const dataLocal = (ms: number) => {
  const d = new Date(ms);
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
};

// Segunda a domingo da semana atual.
export function diasDaSemana(): string[] {
  const h = new Date();
  const desdeSegunda = (h.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) =>
    dataLocal(new Date(h.getFullYear(), h.getMonth(), h.getDate() - desdeSegunda + i).getTime())
  );
}

const NOMES_DIA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// Nome do dia da semana, igual ao usado ao montar o treino ("Segunda", "Terça"...).
export const nomeDoDia = (d: Date = new Date()) => NOMES_DIA[d.getDay()];

// Quantos dias separam duas datas AAAA-MM-DD.
export const diasEntre = (ate: string, de: string) =>
  Math.round((new Date(`${ate}T00:00:00`).getTime() - new Date(`${de}T00:00:00`).getTime()) / 86400000);
