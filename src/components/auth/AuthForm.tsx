"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export type AuthMode = "in" | "up" | "forgot";

function friendly(err: unknown): string {
  const m = String((err as Error)?.message ?? "");
  if (/invalid login/i.test(m)) return "E-mail ou senha incorretos.";
  if (/not confirmed/i.test(m)) return "Confirme seu e-mail primeiro: abra o link que enviamos para sua caixa de entrada.";
  if (/already registered|already exists/i.test(m)) return "Esse e-mail já tem conta. Use Entrar.";
  if (/password/i.test(m)) return "A senha precisa ter pelo menos 6 caracteres.";
  if (/rate limit|too many/i.test(m)) return "Muitas tentativas. Espere um minuto e tente de novo.";
  return "Não deu certo agora. Confira a internet e tente de novo.";
}

/** E-mail and password sign-in, sign-up and password reset, shared by /entrar and /conta. */
export function AuthForm({ initial = "in", onSignedIn }: { initial?: AuthMode; onSignedIn?: () => void }) {
  const [mode, setMode] = useState<AuthMode>(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const go = (m: AuthMode) => {
    setMode(m);
    setMsg(null);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return setMsg({ ok: false, text: "O login ainda não está ativo neste site." });
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onSignedIn?.();
      } else if (mode === "up") {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/entrar` } });
        if (error) throw error;
        if (data.session) onSignedIn?.();
        else setMsg({ ok: true, text: "Conta criada! Enviamos um e-mail de confirmação. Toque no link e depois entre com seu e-mail e senha." });
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/entrar/nova-senha` });
        if (error) throw error;
        setMsg({ ok: true, text: "Pronto! Se houver conta com esse e-mail, enviamos um link para você criar uma nova senha." });
      }
    } catch (err) {
      setMsg({ ok: false, text: friendly(err) });
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "in" ? "Entrar" : mode === "up" ? "Criar sua conta" : "Esqueceu a senha?";
  return (
    <form onSubmit={submit} className="space-y-4" noValidate={false}>
      <h2 className="text-xl font-bold">{title}</h2>
      {mode === "forgot" && <p className="text-sm text-muted">Digite seu e-mail e enviaremos um link para criar uma nova senha.</p>}
      <label className="block text-sm font-medium">
        E-mail
        <input className="input mt-1" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" />
      </label>
      {mode !== "forgot" && (
        <label className="block text-sm font-medium">
          Senha
          <input
            className="input mt-1"
            type="password"
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "up" ? "Pelo menos 6 caracteres" : "Sua senha"}
          />
        </label>
      )}
      {mode === "in" && (
        <div className="text-right">
          <button type="button" className="text-sm font-medium text-accent hover:underline" onClick={() => go("forgot")}>Esqueceu a senha?</button>
        </div>
      )}
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? "Aguarde…" : mode === "in" ? "Entrar" : mode === "up" ? "Criar conta" : "Enviar link"}
      </button>
      {msg && <p className={`text-sm ${msg.ok ? "text-good" : "text-bad"}`} role="status">{msg.text}</p>}
      <p className="text-center text-sm text-muted">
        {mode === "in" ? (
          <>Ainda não tem conta? <button type="button" className="font-semibold text-accent hover:underline" onClick={() => go("up")}>Criar sua conta</button></>
        ) : (
          <>Já tem conta? <button type="button" className="font-semibold text-accent hover:underline" onClick={() => go("in")}>Entrar</button></>
        )}
      </p>
    </form>
  );
}
