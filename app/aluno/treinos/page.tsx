"use client";

import Shell from "../Shell";
import { useAluno } from "../useAluno";
import TreinosAluno from "./TreinosAluno";

export default function PaginaTreinos() {
  const d = useAluno();
  return <Shell dados={d}>{d.aluno && <TreinosAluno dados={d} alunoId={d.aluno.id} />}</Shell>;
}
