import { redirect } from "next/navigation";
import { ALUNOS } from "./dados";

// Por enquanto, a lista de alunos leva direto ao primeiro perfil.
export default function Alunos() {
  redirect(`/alunos/${ALUNOS[0].id}`);
}
