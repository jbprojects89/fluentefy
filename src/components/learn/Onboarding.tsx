"use client";

import Link from "next/link";
import { useState } from "react";
import { CEFR, CEFR_LABEL } from "@/lib/curriculum";
import { LANGS, LANG_BY_CODE } from "@/lib/content/languages";
import { setLanguage, startAtLevel, useLearner, usePrefs, type LearnerState } from "@/lib/learn/store";

export function PageLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded bg-line" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-line" />)}
      </div>
    </main>
  );
}

/** Picks the language, then the starting level. */
export function Onboarding() {
  const prefs = usePrefs();
  const [step, setStep] = useState<"lang" | "level">(prefs?.started.length ? "level" : "lang");
  const [manual, setManual] = useState(false);
  const lang = LANG_BY_CODE[prefs?.lang ?? "en"];
  const hasPlacement = lang.code === "en" || lang.code === "es";

  if (step === "lang") {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="eyebrow">Bem-vindo ao Fluently</p>
        <h1 className="h1 mt-2">Qual idioma você quer aprender?</h1>
        <p className="mt-2 text-muted">Você pode estudar vários ao mesmo tempo. Cada idioma tem sua própria trilha e baralho.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => { setLanguage(l.code); setStep("level"); }} className="tile flex flex-col items-start text-left">
              <span className="text-3xl">{l.flag}</span>
              <span className="mt-3 font-semibold">{l.name}</span>
              <span className="text-sm text-muted" lang={l.code}>{l.hello}</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <button className="text-sm text-muted" onClick={() => setStep("lang")}>← trocar idioma</button>
      <p className="eyebrow mt-4">{lang.flag} {lang.name}</p>
      <h1 className="h1 mt-2">Por onde começamos?</h1>
      <div className="mt-8 grid gap-3">
        <button className="option" onClick={() => startAtLevel("PRE_A1")}>
          <span className="font-semibold">Do zero absoluto (Pré-A1)</span>
          <span className="block text-sm text-muted">Sons, cumprimentos, números e frases do dia a dia já no seu baralho.</span>
        </button>
        {hasPlacement && (
          <Link href="/avaliacao" className="option">
            <span className="font-semibold">Fazer o teste de nível (15 min)</span>
            <span className="block text-sm text-muted">Teste adaptativo que coloca você no nível certo.</span>
          </Link>
        )}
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

/** Renders children only after the learner picked a language and level. */
export function RequireStart({ children }: { children: (s: LearnerState) => React.ReactNode }) {
  const s = useLearner();
  if (!s) return <PageLoading />;
  if (!s.onboarded) return <Onboarding />;
  return <>{children(s)}</>;
}
