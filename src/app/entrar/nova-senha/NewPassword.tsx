"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { useSync } from "@/lib/sync/engine";
import { AuthShell } from "../Login";

/** Opened from the reset e-mail: the link signs the learner in, then they choose a new password. */
export default function NewPassword() {
  const router = useRouter();
  const sync = useSync();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (sync.status === "checking") return <AuthShell><p className="text-center text-muted">Carregando…</p></AuthShell>;
  if (sync.status === "signed-out")
    return (
      <AuthShell>
        <p className="text-sm">Esse link expirou ou já foi usado.</p>
        <Link href="/entrar?modo=esqueci" className="btn-primary mt-4 block text-center">Pedir um novo link</Link>
      </AuthShell>
    );

  return (
    <AuthShell>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const { error } = (await getSupabase()?.auth.updateUser({ password: pw })) ?? {};
          setBusy(false);
          if (error) return setMsg("Não deu certo. Use pelo menos 6 caracteres, diferente da senha antiga.");
          router.replace("/inicio");
        }}
      >
        <h2 className="text-xl font-bold">Criar nova senha</h2>
        <label className="block text-sm font-medium">
          Nova senha
          <input className="input mt-1" type="password" autoComplete="new-password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} />
        </label>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Aguarde…" : "Salvar e entrar"}</button>
        {msg && <p className="text-sm text-bad" role="status">{msg}</p>}
      </form>
    </AuthShell>
  );
}
