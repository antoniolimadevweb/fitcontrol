"use client";

import { useCallback, useEffect, useState } from "react";
import { criarClienteNavegador } from "../lib/supabase";
import type { Avaliacao } from "../lib/alunos";
import type { PesoRegistro, Registro, Treino } from "../lib/aluno";

export type AlunoLogado = { id: string; nome: string; trainer_id: string; meta_semanal: number | null };
export type PersonalDoAluno = { id: string; nome: string };

export function useAluno() {
  const [carregando, setCarregando] = useState(true);
  const [aluno, setAluno] = useState<AlunoLogado | null>(null);
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [pesos, setPesos] = useState<PesoRegistro[]>([]);
  const [personal, setPersonal] = useState<PersonalDoAluno | null>(null);

  const recarregar = useCallback(async () => {
    const supabase = criarClienteNavegador();
    const { data: al } = await supabase.from("students").select("id,nome,trainer_id,meta_semanal").maybeSingle();
    if (!al) {
      setAluno(null);
      setCarregando(false);
      return;
    }
    setAluno(al as AlunoLogado);
    const { data: pe } = await supabase.from("trainers").select("id,nome").maybeSingle();
    setPersonal((pe as PersonalDoAluno | null) ?? null);
    const [tr, av, lg, pw] = await Promise.all([
      supabase
        .from("workouts")
        .select("id,nome,dia_semana,orientacoes,workout_exercises(id,ordem,nome,series,repeticoes,carga_kg,descanso_s,video_slug,video_path)")
        .order("created_at", { ascending: false }),
      supabase
        .from("assessments")
        .select("id,data,peso_kg,gordura_pct,massa_muscular_kg")
        .order("data", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("workout_logs")
        .select("id,data,observacao,workout_id,duracao_s,esforco,cargas")
        .order("data", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(300),
      supabase
        .from("student_weights")
        .select("id,data,peso_kg")
        .order("data", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);
    setTreinos(tr.error ? [] : ((tr.data ?? []) as Treino[]));
    setAvaliacoes(av.error ? [] : ((av.data ?? []) as Avaliacao[]));
    setRegistros(lg.error ? [] : ((lg.data ?? []) as Registro[]));
    setPesos(pw.error ? [] : ((pw.data ?? []) as PesoRegistro[]));
    setCarregando(false);
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { carregando, aluno, personal, treinos, avaliacoes, registros, pesos, recarregar };
}

export type DadosAluno = ReturnType<typeof useAluno>;
