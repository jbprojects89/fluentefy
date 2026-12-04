"use client";

import Link from "next/link";
import { useState } from "react";
import { Parallax } from "@/components/Parallax";
import { Flashcards } from "@/components/learn/Flashcards";
import { Shadowing } from "@/components/learn/Shadowing";
import { ListeningCheck } from "@/components/learn/ListeningCheck";
import { Milestones } from "@/components/learn/Milestones";
import { FinalExam } from "@/components/learn/FinalExam";
import { DAILY_PLAN } from "@/lib/learn/methods";
import { CEFR, CEFR_LABEL, MODULE_BY_LEVEL } from "@/lib/curriculum";
import { startAtLevel, togglePlanBlock, useLearner } from "@/lib/learn/store";

export default function Study() {
  const s = useLearner();
  const [exam, setExam] = useState(false);

  if (!s) return <Loading />;
  if (!s.onboarded) return <Onboarding />;

  const mod = MODULE_BY_LEVEL[s.level];
  const minutesDone = DAILY_PLAN.filter((b) => s.plan.done.includes(b.id)).reduce((a, b) => a + b.minutes, 0);

  return (
    <main className="relative mx-auto w-full max-w-5xl px-4 py-8">
      <Parallax speed={0.25} className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80">
        <div className="absolute right-10 top-0 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
      </Parallax>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{CEFR_LABEL[s.level]} · {mod.name}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Seu dia</h1>
        </div>
        <div className="flex gap-6 text-right">
          <Kpi label="ofensiva" value={`🔥 ${s.streak}`} />
          <Kpi label="recorde" value={String(s.longestStreak)} />
          <Kpi label="hoje" value={`${minutesDone}/30 min`} />
        </div>
      </header>

      <section className="mt-8" aria-labelledby="plano">
        <h2 id="plano" className="sr-only">Plano de hoje</h2>
        <ol className="grid gap-3 sm:grid-cols-4">
          {DAILY_PLAN.map((b) => {
            const done = s.plan.done.includes(b.id);
            return (
              <li key={b.id} className={`card flex flex-col p-4 ${done ? "border-good/50" : ""}`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{b.when} · {b.minutes} min</span>
                  <button
                    onClick={() => togglePlanBlock(b.id)}
                    aria-pressed={done}
                    aria-label={done ? `Desmarcar ${b.when}` : `Marcar ${b.when} como feito`}
                    className={`grid h-6 w-6 place-items-center rounded-full border text-xs ${done ? "border-good bg-good text-bg" : "border-line"}`}
                  >
                    {done ? "✓" : ""}
                  </button>
                </div>
                <p className="mt-1 text-xs text-muted">{b.where}</p>
                <p className="mt-2 flex-1 text-sm text-muted">{b.what}</p>
                <Link href={b.href} className="mt-3 text-sm font-medium text-accent">Abrir →</Link>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Flashcards s={s} />
          <Shadowing s={s} />
        </div>
        <div className="space-y-6">
          <Parallax speed={-0.04}>
            <Milestones s={s} onExam={() => setExam(true)} />
          </Parallax>
          <ListeningCheck s={s} />
          <section className="card">
            <h2 className="font-semibold">Atividade</h2>
            {s.events.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Nada ainda. Faça a primeira revisão ou mande uma mensagem ao tutor.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {s.events.slice(0, 6).map((e) => (
                  <li key={e.at} className="flex justify-between gap-2">
                    <span>{e.text}</span>
                    <time className="shrink-0 text-muted">{new Date(e.at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      {exam && <FinalExam level={s.level} onClose={() => setExam(false)} />}
    </main>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function Loading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8" aria-busy="true">
      <div className="h-8 w-40 animate-pulse rounded bg-line" />
      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-line" />)}
      </div>
    </main>
  );
}

function Onboarding() {
  const [manual, setManual] = useState(false);
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <p className="eyebrow">Bem-vindo</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">Por onde começamos?</h1>
      <div className="mt-8 grid gap-3">
        <button className="option" onClick={() => startAtLevel("PRE_A1")}>
          <span className="font-semibold">Do zero absoluto (Pré-A1)</span>
          <span className="block text-sm text-muted">Alfabeto, sons, To Be, números. Com 24 frases do dia a dia já no baralho.</span>
        </button>
        <Link href="/avaliacao" className="option">
          <span className="font-semibold">Fazer o teste de nível (15 min)</span>
          <span className="block text-sm text-muted">Teste adaptativo que coloca você no nível certo.</span>
        </Link>
        <button className="option" onClick={() => setManual(!manual)}>
          <span className="font-semibold">Já sei meu nível</span>
        </button>
        {manual && (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {CEFR.map((c) => (
              <button key={c} className="btn-ghost px-2" onClick={() => startAtLevel(c)}>{CEFR_LABEL[c]}</button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
