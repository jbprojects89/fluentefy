"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { signOut, syncNow, useSync } from "@/lib/sync/engine";

const WHAT_SYNCS = [
  ["📈", "Progresso e nível", "Nível CEFR, metas de cada nível, XP, sequência de dias e notas das 5 habilidades."],
  ["🧠", "Flashcards", "Todos os cartões e quando cada um volta para revisão."],
  ["📚", "Curso e simulados", "Lições concluídas, simulados e exames finais."],
  ["🤖", "Conversas com a IA", "Histórico do tutor com as correções."],
  ["🎯", "Teste de nível e preferências", "Resultado do teste, idiomas em estudo, idioma atual e meta diária."],
] as const;

function when(ms: number | null) {
  return ms ? new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—";
}

export default function Account() {
  const sync = useSync();
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 lg:py-10">
      <p className="eyebrow">Você</p>
      <h1 className="h1 mt-1">Conta e sincronização</h1>
      <p className="mt-2 text-muted">Entre com a mesma conta no celular e no computador. O que você faz em um aparece no outro.</p>

      <div className="mt-6">
        {sync.status === "off" ? (
          <div className="card text-sm text-muted">A sincronização ainda não está ativa neste site. Seu progresso fica salvo neste aparelho.</div>
        ) : sync.status === "signed-out" ? (
          <SignIn />
        ) : (
          <div className="card">
            <p className="text-sm text-muted">Conectado como</p>
            <p className="text-lg font-semibold">{sync.email}</p>
            <p className="mt-3 text-sm" role="status">
              {sync.status === "syncing" && "⏳ Sincronizando…"}
              {sync.status === "synced" && `✅ Sincronizado às ${when(sync.lastSyncAt)}`}
              {sync.status === "offline" && "📴 Sem internet. Tudo fica salvo aqui e sincroniza quando a conexão voltar."}
              {sync.status === "error" && "⚠️ Não foi possível sincronizar agora. Vamos tentar de novo sozinhos."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => void syncNow()} disabled={sync.status === "syncing"}>Sincronizar agora</button>
              <button className="btn-ghost" onClick={() => void signOut()}>Sair</button>
            </div>
            <p className="mt-3 text-xs text-muted">Ao sair, o progresso continua neste aparelho.</p>
            <NewPassword />
          </div>
        )}
      </div>

      <section className="mt-8">
        <h2 className="font-semibold">O que sincroniza</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {WHAT_SYNCS.map(([icon, title, text]) => (
            <li key={title} className="card p-4">
              <p className="font-semibold">{icon} {title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Funciona sem internet: cada mudança fica guardada no aparelho e sobe quando a conexão volta. Se você estudou nos dois aparelhos ao mesmo
          tempo, o app junta tudo: nenhum cartão, lição ou conversa se perde, e vale o maior XP e o nível mais alto.
        </p>
      </section>
    </main>
  );
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/conta` } });
        if (error) throw error;
        if (!data.session) setMsg({ ok: true, text: "Enviamos um e-mail de confirmação. Toque no link e depois entre aqui com seu e-mail e senha." });
      }
    } catch (err) {
      const m = String((err as Error)?.message ?? "");
      const text = /invalid login/i.test(m)
        ? "E-mail ou senha incorretos."
        : /not confirmed/i.test(m)
          ? "Confirme seu e-mail primeiro (veja sua caixa de entrada)."
          : /already registered/i.test(m)
            ? "Esse e-mail já tem conta. Use Entrar."
            : /password/i.test(m)
              ? "A senha precisa ter pelo menos 6 caracteres."
              : "Não deu certo agora. Confira a internet e tente de novo.";
      setMsg({ ok: false, text });
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    const sb = getSupabase();
    if (!sb || !email) return setMsg({ ok: false, text: "Digite seu e-mail acima primeiro." });
    await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/conta` });
    setMsg({ ok: true, text: "Se houver conta com esse e-mail, enviamos um link para criar uma nova senha." });
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <div className="flex gap-2">
        <button type="button" className={`chip ${mode === "in" ? "chip-on" : ""}`} onClick={() => setMode("in")}>Entrar</button>
        <button type="button" className={`chip ${mode === "up" ? "chip-on" : ""}`} onClick={() => setMode("up")}>Criar conta</button>
      </div>
      <label className="block text-sm">
        E-mail
        <input className="input mt-1" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block text-sm">
        Senha
        <input className="input mt-1" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Aguarde…" : mode === "in" ? "Entrar e sincronizar" : "Criar conta"}</button>
      {mode === "in" && <button type="button" className="text-sm text-muted underline" onClick={() => void reset()}>Esqueci a senha</button>}
      {msg && <p className={`text-sm ${msg.ok ? "text-good" : "text-bad"}`} role="status">{msg.text}</p>}
      <p className="text-xs text-muted">O que você já fez neste aparelho entra na conta ao entrar.</p>
    </form>
  );
}

function NewPassword() {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  if (!open) return <button className="mt-3 text-sm text-muted underline" onClick={() => setOpen(true)}>Trocar senha</button>;
  return (
    <form
      className="mt-4 flex flex-wrap items-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const { error } = (await getSupabase()?.auth.updateUser({ password: pw })) ?? {};
        setMsg(error ? "Não deu certo. Use pelo menos 6 caracteres." : "Senha alterada.");
      }}
    >
      <label className="block flex-1 text-sm">
        Nova senha
        <input className="input mt-1" type="password" autoComplete="new-password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <button className="btn-ghost">Salvar</button>
      {msg && <p className="w-full text-sm text-muted" role="status">{msg}</p>}
    </form>
  );
}
