"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { AuthForm } from "@/components/auth/AuthForm";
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
        {sync.status === "checking" ? null : sync.status === "off" ? (
          <div className="card text-sm text-muted">A sincronização ainda não está ativa neste site. Seu progresso fica salvo neste aparelho.</div>
        ) : sync.status === "signed-out" ? (
          <div className="card"><AuthForm /></div>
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
