"use client";

import { useMemo, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { Quiz, type QuizResult } from "@/components/learn/Quiz";
import { CEFR, CEFR_LABEL, type Cefr } from "@/lib/curriculum";
import { EXAM_BY_LEVEL, LANG_BY_CODE, SKILL_LABEL, pickQuestions, shuffle, type Skill } from "@/lib/content";
import { recordMockExam, type LearnerState } from "@/lib/learn/store";

export default function Exams() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const lang = LANG_BY_CODE[s.lang];
  const [level, setLevel] = useState<Cefr>(s.level === "PRE_A1" ? "A1" : s.level);
  const [run, setRun] = useState(0);
  const [res, setRes] = useState<QuizResult | null>(null);
  const qs = useMemo(() => {
    const seed = `mock-${run}`;
    const parts: Skill[] = ["reading", "listening", "grammar", "vocab"];
    return shuffle(parts.flatMap((k) => pickQuestions(s.lang, { skill: k, level, count: 5, seed: seed + k })), seed);
  }, [run, level, s.lang]);
  const exams = EXAM_BY_LEVEL[s.lang];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name} · Certificação</p>
      <h1 className="h1 mt-2">Simulados no formato das provas</h1>
      <p className="mt-2 text-muted">Prepare-se para {lang.exams.join(", ")}. Cada simulado mistura leitura, compreensão oral, gramática e vocabulário do nível escolhido.</p>

      {run === 0 || res ? (
        <>
          {res && (
            <section className="card mt-6">
              <div className="flex items-baseline justify-between">
                <h2 className="font-semibold">Resultado · {exams[level] ?? CEFR_LABEL[level]}</h2>
                <span className={`text-3xl font-black ${res.pct >= 70 ? "text-good" : "text-bad"}`}>{res.pct}%</span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-4">
                {Object.entries(res.bySkill).map(([k, v]) => (
                  <li key={k} className="rounded-xl bg-bg p-3">
                    <p className="text-xs text-muted">{SKILL_LABEL[k as Skill] ?? k}</p>
                    <p className="text-lg font-bold">{Math.round((v.correct / v.total) * 100)}%</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted">{res.pct >= 70 ? "Nível de aprovação na maioria das provas oficiais (≈ 60–70%)." : "Abaixo da linha de aprovação. Reforce a parte mais fraca e tente de novo."}</p>
            </section>
          )}
          <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {CEFR.filter((c) => c !== "PRE_A1").map((c) => (
              <button key={c} onClick={() => setLevel(c)} className={`tile p-3 text-center ${level === c ? "border-accent bg-soft" : ""}`}>
                <p className="font-bold">{CEFR_LABEL[c]}</p>
                <p className="text-[11px] text-muted">{exams[c] ?? "—"}</p>
              </button>
            ))}
          </div>
          <button className="btn-primary mt-6" onClick={() => { setRes(null); setRun(run + 1); }}>Começar simulado {CEFR_LABEL[level]} ({qs.length} questões)</button>
          {s.exams.length > 0 && (
            <section className="mt-8">
              <h2 className="font-semibold">Histórico</h2>
              <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-surface text-sm">
                {s.exams.slice(0, 8).map((e) => (
                  <li key={e.at} className="flex justify-between p-3">
                    <span>{e.kind === "final" ? "Exame final" : "Simulado"} {CEFR_LABEL[e.level]}</span>
                    <span className="font-semibold">{e.score}%</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <section className="card mt-6">
          <Quiz coach={false} key={run} questions={qs} lang={s.lang} title="Questão" onDone={(r) => { setRes(r); recordMockExam(level, r.pct); }} />
        </section>
      )}
    </main>
  );
}
