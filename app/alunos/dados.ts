export type Aluno = {
  id: string;
  nome: string;
  iniciais: string;
  status: string;
  cor: "" | "aval" | "off";
  objetivo: string;
  altura: number;
  contato: string;
  treino: string;
  proxima: string;
  obs: string;
  peso: number[];
  gordura: number[];
  massa: number[];
};

// Dados fictícios (Fase 1). Cada lista tem 6 valores: de julho a dezembro.
export const ALUNOS: Aluno[] = [
  {
    id: "ana-souza", nome: "Ana Souza", iniciais: "AS", status: "Em acompanhamento", cor: "",
    objetivo: "Emagrecimento e definição", altura: 1.65, contato: "(85) 90000-0001",
    treino: "Treino A – Peito e Tríceps", proxima: "05/12/2026",
    obs: "Boa adesão aos treinos. Reforçar o alongamento ao final de cada sessão.",
    peso: [70.5, 70, 69.4, 69, 68.4, 68], gordura: [23, 22.4, 21.6, 21, 20.4, 20], massa: [47.2, 47.5, 47.9, 48.2, 48.6, 49],
  },
  {
    id: "carlos-mendes", nome: "Carlos Mendes", iniciais: "CM", status: "Em acompanhamento", cor: "",
    objetivo: "Recomposição corporal", altura: 1.78, contato: "(85) 90000-0002",
    treino: "Treino B – Costas e Bíceps", proxima: "10/12/2026",
    obs: "Aumentar a carga da remada na próxima semana, se a execução continuar firme.",
    peso: [84, 83.2, 82.6, 81.9, 81.5, 80.8], gordura: [22, 21.3, 20.8, 20.1, 19.7, 19.2], massa: [62, 62.4, 62.9, 63.3, 63.6, 64],
  },
  {
    id: "juliana-costa", nome: "Juliana Costa", iniciais: "JC", status: "Em avaliação", cor: "aval",
    objetivo: "Condicionamento físico", altura: 1.62, contato: "(85) 90000-0003",
    treino: "Treino C – Pernas", proxima: "15/12/2026",
    obs: "Avaliação física marcada. Conferir medidas e ajustar a ficha depois.",
    peso: [62, 61.6, 61.3, 61, 60.8, 60.5], gordura: [26, 25.2, 24.5, 24, 23.4, 23], massa: [41, 41.3, 41.6, 41.8, 42.1, 42.4],
  },
  {
    id: "rafael-lima", nome: "Rafael Lima", iniciais: "RL", status: "Inativo desde outubro", cor: "off",
    objetivo: "Ganho de massa magra", altura: 1.74, contato: "(85) 90000-0004",
    treino: "Treino D – Ombros e Abdômen", proxima: "Sem data",
    obs: "Parou os treinos em outubro. Vale um contato para retomar.",
    peso: [77, 77.4, 77.2, 77.9, 78.1, 78.3], gordura: [21, 21.3, 21.2, 21.8, 22, 22.1], massa: [58, 58.1, 58, 58.2, 58.2, 58.3],
  },
];
