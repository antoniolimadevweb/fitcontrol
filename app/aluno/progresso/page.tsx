"use client";

import Shell from "../Shell";
import { useAluno } from "../useAluno";
import ProgressoAluno from "./ProgressoAluno";

export default function PaginaProgresso() {
  const d = useAluno();
  return <Shell dados={d}>{d.aluno && <ProgressoAluno dados={d} alunoId={d.aluno.id} />}</Shell>;
}
