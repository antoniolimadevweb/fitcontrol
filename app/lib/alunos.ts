export type StatusAluno = "em_acompanhamento" | "em_avaliacao" | "inativo";

export type Aluno = {
  id: string;
  nome: string;
  contato: string | null;
  objetivo: string | null;
  altura_m: number | null;
  status: StatusAluno;
  observacoes: string | null;
  consentimento_em: string | null;
  user_id: string | null;
  codigo_convite: string | null;
  meta_semanal: number | null;
  created_at: string;
};

export type Avaliacao = {
  id: string;
  data: string;
  peso_kg: number | null;
  gordura_pct: number | null;
  massa_muscular_kg: number | null;
};

export const STATUS: Record<StatusAluno, { rotulo: string; cor: string }> = {
  em_acompanhamento: { rotulo: "Em acompanhamento", cor: "" },
  em_avaliacao: { rotulo: "Em avaliação", cor: "aval" },
  inativo: { rotulo: "Inativo", cor: "off" },
};

export const iniciais = (nome: string) =>
  nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");

export const fmt = (n: number | null | undefined, casas = 1) =>
  n == null
    ? "—"
    : Number(n).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

// "2026-12-04" vira "04/12/2026"
export const dataBR = (iso: string) => iso.split("-").reverse().join("/");

export function hoje() {
  const d = new Date();
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

// Texto digitado vira número. Vazio vira null. Inválido vira NaN. Aceita vírgula.
export function paraNumero(texto: string): number | null {
  const t = texto.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}
