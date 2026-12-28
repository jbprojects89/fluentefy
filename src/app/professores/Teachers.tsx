"use client";

import Link from "next/link";
import { RequireStart } from "@/components/learn/Onboarding";
import { TutorAvatar, tutorSay } from "@/components/tutor/Tutor";
import { LANGS, LANG_BY_CODE } from "@/lib/content/languages";
import { setTutor, usePrefs, type LearnerState } from "@/lib/learn/store";
import { scenarioForTheme } from "@/lib/learn/scenarios";
import { tutorFor, tutorsFor, type Tutor } from "@/lib/tutors";

export default function Teachers() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const prefs = usePrefs();
  const current = tutorFor(s.lang, prefs?.tutors?.[s.lang]);
  const lang = LANG_BY_CODE[s.lang];
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name}</p>
      <h1 className="h1 mt-2">Seus professores nativos</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Cada idioma tem professores animados que falam com sotaque nativo, acompanham suas lições, reagem às suas respostas e corrigem cada erro explicando o motivo. Escolha quem vai te acompanhar.
      </p>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {tutorsFor(s.lang).map((t) => <Card key={t.id} t={t} chosen={t.id === current.id} />)}
      </section>

      <section className="mt-12">
        <h2 className="font-semibold">Professores dos outros idiomas</h2>
        <p className="mt-1 text-sm text-muted">A escolha vale para quando você estudar aquele idioma.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LANGS.filter((l) => l.code !== s.lang).flatMap((l) => tutorsFor(l.code)).map((t) => {
            const chosen = tutorFor(t.lang, prefs?.tutors?.[t.lang]).id === t.id && tutorsFor(t.lang).length > 1;
            return (
              <li key={t.id} className={`tile flex items-center gap-3 ${chosen ? "border-accent" : ""}`}>
                <button onClick={() => tutorSay(t, t.lines.hello)} aria-label={`Ouvir ${t.name}`} className="shrink-0"><TutorAvatar tutor={t} size={64} /></button>
                <div className="min-w-0">
                  <p className="font-semibold">{t.name} <span className="text-sm font-normal text-muted">{t.flag} {t.city}</span></p>
                  <p className="text-xs text-muted">{LANG_BY_CODE[t.lang].name}</p>
                  {tutorsFor(t.lang).length > 1 && (
                    <button onClick={() => setTutor(t.lang, t.id)} className="mt-1 text-xs text-accent">{chosen ? "✓ escolhido" : "Escolher"}</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

function Card({ t, chosen }: { t: Tutor; chosen: boolean }) {
  return (
    <article className={`card flex flex-col gap-4 sm:flex-row ${chosen ? "border-accent ring-2 ring-accent/30" : ""}`}>
      <button onClick={() => tutorSay(t, t.lines.hello)} className="grid shrink-0 place-items-center self-center rounded-3xl bg-soft p-3" aria-label={`Ouvir ${t.name} se apresentar`}>
        <TutorAvatar tutor={t} size={140} mood={chosen ? "happy" : "idle"} />
      </button>
      <div className="flex flex-1 flex-col">
        <p className="text-xl font-black">{t.name}</p>
        <p className="text-sm text-muted">{t.flag} {t.city}, {t.country} · sotaque {t.speech}</p>
        <p className="mt-3 text-sm">{t.bio}</p>
        <p className="mt-1 text-sm text-muted">{t.style}</p>
        <p className="mt-3 text-sm italic" lang={t.lang}>“{t.lines.hello}”</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <button className="btn-ghost text-sm" onClick={() => tutorSay(t, t.lines.hello)}>🔊 Ouvir</button>
          {chosen ? (
            <Link href={`/conversar?cenario=${scenarioForTheme("intro").id}`} className="btn-primary text-sm">Conversar com {t.name}</Link>
          ) : (
            <button className="btn-primary text-sm" onClick={() => setTutor(t.lang, t.id)}>Escolher {t.name}</button>
          )}
        </div>
      </div>
    </article>
  );
}
