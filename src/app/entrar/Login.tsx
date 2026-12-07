"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { AuthForm, type AuthMode } from "@/components/auth/AuthForm";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSync } from "@/lib/sync/engine";

/** Only same-site paths, so a crafted link cannot send the learner elsewhere after sign-in. */
function safeNext(raw: string | null): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/entrar") ? raw : "/inicio";
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-rose-500/10 blur-3xl" />
      <div className="absolute right-4 top-[calc(env(safe-area-inset-top)+1rem)]"><ThemeToggle /></div>
      <div className="relative w-full max-w-sm">
        <Link href="/" className="flex flex-col items-center gap-3" aria-label="Fluently, página inicial">
          <LogoMark size={64} />
          <span className="text-3xl font-black tracking-tight">fluent<span className="text-grad">ly</span></span>
        </Link>
        <p className="mt-2 text-center text-sm text-muted">Idiomas do zero à fluência, no celular e na web.</p>
        <div className="card mt-6">{children}</div>
      </div>
    </main>
  );
}

export default function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const sync = useSync();
  const next = safeNext(params.get("next"));
  const initial: AuthMode = params.get("modo") === "criar" ? "up" : params.get("modo") === "esqueci" ? "forgot" : "in";

  // Already signed in (or sign-in just finished, or no accounts on this site): go to the app.
  const signedIn = sync.status !== "checking" && sync.status !== "signed-out";
  useEffect(() => {
    if (signedIn) router.replace(next);
  }, [signedIn, next, router]);

  return (
    <AuthShell>
      <AuthForm initial={initial} onSignedIn={() => router.replace(next)} />
    </AuthShell>
  );
}
