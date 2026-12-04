"use client";

import { MODULE_BY_LEVEL, CEFR_LABEL } from "@/lib/curriculum";
import type { LearnerState } from "@/lib/learn/store";

export function Milestones({ s, onExam }: { s: LearnerState; onExam: () => void }) {
  const m = MODULE_BY_LEVEL[s.level].milestones;
  const p = s.progress[s.level];
  const rows = [
    { k: "Palavras ativas", v: p.activeWords, goal: m.activeWords, fmt: (n: number) => n.toLocaleString("pt-BR") },
    { k: "Escrita", v: p.writing ?? 0, goal: m.writingPct, fmt: (n: number) => `${Math.round(n)}%`, none: p.writing == null },
    { k: "Listening", v: p.listening ?? 0, goal: m.listeningPct, fmt: (n: number) => `${Math.round(n)}%`, none: p.listening == null },
    { k: "Speaking", v: p.speakingMinutes, goal: m.speakingMinutes, fmt: (n: number) => `${Math.floor(n)} min` },
    { k: "Clareza", v: p.clarity ?? 0, goal: m.clarityPct, fmt: (n: number) => `${Math.round(n)}%`, none: p.clarity == null },
  ];
  const done = rows.filter((r) => r.v >= r.goal).length;
  return (
    <section className="card" aria-labelledby="marcos">
      <div className="flex items-baseline justify-between">
        <h2 id="marcos" className="font-semibold">Marcos do {CEFR_LABEL[s.level]}</h2>
        <span className="text-sm text-muted">{done}/5</span>
      </div>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => {
          const pct = r.goal === 0 ? 100 : Math.min(100, (r.v / r.goal) * 100);
          return (
            <li key={r.k}>
              <div className="flex justify-between text-sm">
                <span>{r.k}</span>
                <span className={r.v >= r.goal ? "font-semibold text-good" : "text-muted"}>
                  {r.none ? "sem medição" : r.fmt(r.v)} <span className="text-muted">/ {r.goal ? r.fmt(r.goal) : "livre"}</span>
                </span>
              </div>
              <div className="bar mt-1.5" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={r.k}>
                <span style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <button onClick={onExam} disabled={p.status !== "EXAM_READY"} className="btn-primary mt-5 w-full">
        {p.status === "EXAM_READY" ? "Fazer o exame final" : `Exame final libera com 5/5 marcos (mín. ${m.examPct}%)`}
      </button>
    </section>
  );
}
