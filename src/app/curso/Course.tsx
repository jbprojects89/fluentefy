"use client";

import Link from "next/link";
import { RequireStart } from "@/components/learn/Onboarding";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE, THEMES, pack, units } from "@/lib/content";
import type { LearnerState } from "@/lib/learn/store";

export default function Course() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const lang = LANG_BY_CODE[s.lang];
  const list = units(s.lang);
  const p = pack(s.lang);
  const done = list.filter((u) => s.lessonsDone.includes(`${s.lang}-${u.theme}`)).length;
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} Curso de {lang.name.toLowerCase()}</p>
      <h1 className="h1 mt-2">Unidades por situação real</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Cada lição tem 5 etapas: vocabulário com áudio, cena de conversação, exercícios, fala com reconhecimento de voz e escrita corrigida.
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className="chip">{done}/{list.length} unidades concluídas</span>
        <span className="chip">{p.phrases.length} expressões</span>
        <span className="chip">{p.dialogues.length} cenas</span>
        <span className="chip">{p.readings.length} textos</span>
      </div>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((u, idx) => {
          const t = THEMES.find((x) => x.id === u.theme)!;
          const isDone = s.lessonsDone.includes(`${s.lang}-${u.theme}`);
          const hasScene = p.dialogues.some((d) => d.theme === u.theme);
          return (
            <li key={u.theme}>
              <Link href={`/curso/${u.theme}`} className={`tile flex h-full flex-col ${isDone ? "border-good/60" : ""}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">Unidade {idx + 1} · {CEFR_LABEL[u.level]}</span>
                  {isDone && <span className="text-xs font-semibold text-good">✓ concluída</span>}
                </div>
                <p className="mt-2 text-lg font-bold">{t.icon} {t.label}</p>
                <p lang={s.lang} className="mt-1 line-clamp-2 text-sm text-muted">{u.phrases.slice(0, 3).map((x) => x.t).join(" · ")}</p>
                <p className="mt-auto pt-3 text-xs text-muted">{u.phrases.length} expressões{hasScene ? " · 🎬 cena" : ""}</p>
              </Link>
            </li>
          );
        })}
      </ol>
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <Link href="/praticar/reading" className="tile"><p className="font-semibold">📖 Leitura graduada</p><p className="mt-1 text-sm text-muted">Textos com glossário e perguntas.</p></Link>
        <Link href="/videos" className="tile"><p className="font-semibold">🎬 Cenas de conversação</p><p className="mt-1 text-sm text-muted">Assista e interprete um dos papéis.</p></Link>
        <Link href="/simulados" className="tile"><p className="font-semibold">🏅 Simulados</p><p className="mt-1 text-sm text-muted">{lang.exams.join(", ")}</p></Link>
      </section>
    </main>
  );
}
