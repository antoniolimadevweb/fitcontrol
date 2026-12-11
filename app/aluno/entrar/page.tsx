"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "../../lib/supabase";
import TemaToggle from "../../TemaToggle";

function traduzir(msg: string) {
  if (msg.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
  if (msg.includes("already registered")) return "Já existe uma conta com esse e-mail.";
  if (msg.includes("at least")) return "A senha precisa ter pelo menos 8 caracteres.";
  if (msg.includes("Email not confirmed")) return "Confirme seu e-mail antes de entrar.";
  return "Não foi possível concluir. Tente novamente.";
}

export default function EntrarAluno() {
  const router = useRouter();
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [aceito, setAceito] = useState(false);
  const [erro, setErro] = useState("");
  const [info, setInfo] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setInfo("");
    if (modo === "criar" && !aceito) {
      setErro("Aceite os termos para criar a conta.");
      return;
    }
    setCarregando(true);
    const supabase = criarClienteNavegador();

    if (modo === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (error) setErro(traduzir(error.message));
      else {
        router.push("/aluno");
        router.refresh();
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: { data: { nome, papel: "aluno", aceitou_termos_em: new Date().toISOString() } },
      });
      if (error) setErro(traduzir(error.message));
      else if (data.session) {
        router.push("/aluno");
        router.refresh();
      } else {
        setInfo("Conta criada! Confirme pelo link que enviamos para o seu e-mail e depois entre.");
      }
    }
    setCarregando(false);
  }

  return (
    <main className="login">
      <TemaToggle className="tema-canto" />
      <div className="logo" style={{ justifyContent: "center", marginBottom: 22 }}>
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M5 11v10M9 8v16M27 11v10M23 8v16M9 16h14" />
        </svg>
        <span>Treino<b>Junto</b></span>
      </div>

      <form className="card login-card" onSubmit={enviar}>
        <h1 style={{ fontSize: 22 }}>{modo === "entrar" ? "Área do aluno" : "Criar conta de aluno"}</h1>
        <p className="sub">
          {modo === "entrar"
            ? "Entre para ver seus treinos e sua evolução."
            : "Depois de criar a conta, você vai informar o código que seu personal te passou."}
        </p>

        {modo === "criar" && (
          <label className="f">Seu nome
            <input className="in" value={nome} onChange={(e) => setNome(e.target.value)} required autoComplete="name" />
          </label>
        )}
        <label className="f">E-mail
          <input className="in" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="f">Senha
          <input
            className="in" type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
            required minLength={8} autoComplete={modo === "entrar" ? "current-password" : "new-password"}
          />
        </label>

        {modo === "criar" && (
          <label className="check">
            <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} />
            <span>
              Li e aceito os <Link href="/privacidade" target="_blank">termos de uso e a política de privacidade</Link>.
            </span>
          </label>
        )}
        {erro && <p className="msg erro" role="alert">{erro}</p>}
        {info && <p className="msg ok" role="status">{info}</p>}

        <button className="btn" type="submit" disabled={carregando}>
          {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Criar conta"}
        </button>
        <button
          type="button" className="sair"
          onClick={() => { setModo(modo === "entrar" ? "criar" : "entrar"); setErro(""); setInfo(""); }}
        >
          {modo === "entrar" ? "Ainda não tenho conta" : "Já tenho conta"}
        </button>
        <Link href="/login" className="sair">Sou personal trainer</Link>
      </form>
    </main>
  );
}
