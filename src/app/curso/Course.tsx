"use client";

import Link from "next/link";
import { RequireStart } from "@/components/learn/Onboarding";
import { CEFR, CEFR_LABEL, MODULE_BY_LEVEL } from "@/lib/curriculum";
import { TutorBubble } from "@/components/tutor/Tutor";
import { LANG_BY_CODE, THEMES, pack, units } from "@/lib/content";
import { useTutor, type LearnerState } from "@/lib/learn/store";

export default function Course() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const lang = LANG_BY_CODE[s.lang];
  const list = units(s.lang);
  const p = pack(s.lang);
  const done = list.filter((u) => s.lessonsDone.includes(`${s.lang}-${u.theme}`)).length;
  const next = list.find((u) => !s.lessonsDone.includes(`${s.lang}-${u.theme}`));
  const tutor = useTutor();
  const modules = CEFR.map((level) => ({ level, items: list.filter((u) => u.level === level) })).filter((m) => m.items.length);
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} Curso de {lang.name.toLowerCase()}</p>
      <h1 className="h1 mt-2">Módulos e aulas por situação real</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Os módulos seguem os níveis do Quadro Europeu (CEFR). Cada aula tem 5 etapas guiadas pelo seu professor nativo: vocabulário com áudio, cena animada, exercícios corrigidos, fala com reconhecimento de voz e escrita corrigida.
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className="chip">{done}/{list.length} aulas concluídas</span>
        <span className="chip">{p.phrases.length} expressões</span>
        <span className="chip">{p.dialogues.length} cenas</span>
        <span className="chip">{p.readings.length} textos</span>
      </div>
      <TutorBubble className="mt-6" tutor={tutor} size={72}>
        <p>{next ? <>Sua próxima aula é <b>{THEMES.find((x) => x.id === next.theme)!.label}</b>. Eu acompanho você em cada etapa.</> : "Você concluiu todas as unidades! Faça um simulado ou converse comigo para manter o ritmo."}</p>
      </TutorBubble>

      <div className="mt-8 space-y-8">
        {modules.map(({ level, items }) => {
          const doneHere = items.filter((u) => s.lessonsDone.includes(`${s.lang}-${u.theme}`)).length;
          return (
            <section key={level} aria-labelledby={`mod-${level}`}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="eyebrow">Módulo {CEFR_LABEL[level]}</p>
                  <h2 id={`mod-${level}`} className="text-lg font-bold">{MODULE_BY_LEVEL[level].name}</h2>
                </div>
                <span className="text-sm text-muted">{doneHere}/{items.length} aulas</span>
              </div>
              <div className="bar mt-2"><span style={{ width: `${(doneHere / items.length) * 100}%` }} /></div>
              <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((u) => {
                  const t = THEMES.find((x) => x.id === u.theme)!;
                  const idx = list.indexOf(u);
                  const isDone = s.lessonsDone.includes(`${s.lang}-${u.theme}`);
                  const isNext = next?.theme === u.theme;
                  const scene = p.dialogues.find((d) => d.theme === u.theme);
                  return (
                    <li key={u.theme}>
                      <Link href={`/curso/${u.theme}`} className={`tile flex h-full flex-col ${isDone ? "border-good/60" : isNext ? "border-accent ring-2 ring-accent/30" : ""}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted">Aula {idx + 1}</span>
                          {isDone ? <span className="text-xs font-semibold text-good">✓ concluída</span> : isNext ? <span className="text-xs font-semibold text-accent">▶ continuar</span> : null}
                        </div>
                        <p className="mt-2 text-lg font-bold">{t.icon} {t.label}</p>
                        <p lang={s.lang} className="mt-1 line-clamp-2 text-sm text-muted">{u.phrases.slice(0, 3).map((x) => x.t).join(" · ")}</p>
                        <p className="mt-auto pt-3 text-xs text-muted">{u.phrases.length} expressões · 🎬 {scene?.title ?? "cena"} · 5 etapas</p>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <Link href="/praticar/reading" className="tile"><p className="font-semibold">📖 Leitura graduada</p><p className="mt-1 text-sm text-muted">Textos com glossário e perguntas.</p></Link>
        <Link href="/videos" className="tile"><p className="font-semibold">🎬 Cenas de conversação</p><p className="mt-1 text-sm text-muted">Assista e interprete um dos papéis.</p></Link>
        <Link href="/simulados" className="tile"><p className="font-semibold">🏅 Simulados</p><p className="mt-1 text-sm text-muted">{lang.exams.join(", ")}</p></Link>
      </section>
    </main>
  );
}
