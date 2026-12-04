"use client";

import { useMemo, useState } from "react";
import { BANK_EN } from "@/lib/placement/bank-en";
import { MODULE_BY_LEVEL, CEFR_LABEL, type Cefr } from "@/lib/curriculum";
import { recordFinalExam } from "@/lib/learn/store";
import { speak } from "@/lib/learn/speech";
import type { Level } from "@/lib/placement/types";

const MAP: Record<Cefr, Level[]> = {
  PRE_A1: ["A1"], A1: ["A1", "A2"], A2: ["A2", "A1"], B1: ["B1", "A2"], B2: ["B2", "B1"], C1: ["C1", "B2"], C2: ["C2", "C1"],
};

export function FinalExam({ level, onClose }: { level: Cefr; onClose: () => void }) {
  const items = useMemo(() => {
    const [main, extra] = MAP[level];
    const a = BANK_EN.filter((i) => i.level === main);
    const b = extra ? BANK_EN.filter((i) => i.level === extra).slice(0, 2) : [];
    return [...a, ...b];
  }, [level]);
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [result, setResult] = useState<null | { score: number; passed: boolean; next: Cefr | null }>(null);
  const item = items[idx];
  const min = MODULE_BY_LEVEL[level].milestones.examPct;

  function answer(k: number) {
    const c = correct + (k === item.answer ? 1 : 0);
    if (idx + 1 < items.length) {
      setCorrect(c);
      setIdx(idx + 1);
    } else {
      const score = Math.round((c / items.length) * 100);
      const r = recordFinalExam(score);
      setResult({ score, ...r });
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={`Exame final ${CEFR_LABEL[level]}`} className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-surface p-6 sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Exame final · {CEFR_LABEL[level]} · mínimo {min}%</p>
          <button onClick={onClose} aria-label="Fechar" className="text-muted">✕</button>
        </div>
        {result ? (
          <div className="py-8 text-center">
            <p className="text-5xl font-black">{result.score}%</p>
            <p className="mt-3 font-semibold">{result.passed ? (result.next ? `Aprovado! Você agora está no ${CEFR_LABEL[result.next]}.` : "Aprovado! Você concluiu o C2.") : `Ainda não foi desta vez. Você precisa de ${min}%.`}</p>
            <p className="mt-1 text-sm text-muted">{result.passed ? "Novo módulo desbloqueado com cartões iniciais." : "Revise os pontos fracos e tente de novo quando quiser."}</p>
            <button onClick={onClose} className="btn-primary mt-6">Continuar</button>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm text-muted">Questão {idx + 1} de {items.length}</p>
            {item.passage && <p lang="en" className="mt-3 rounded-xl bg-bg p-3 text-sm">{item.passage}</p>}
            {item.audio && <button className="btn-ghost mt-3" onClick={() => speak(item.audio!)}>▶ Ouvir áudio</button>}
            <p lang="en" className="mt-4 font-medium">{item.prompt}</p>
            <div className="mt-3 grid gap-2">
              {item.options.map((o, k) => ({ o, k })).sort((x, y) => x.o.localeCompare(y.o)).map(({ o, k }) => (
                <button key={k} lang="en" className="option text-sm" onClick={() => answer(k)}>{o}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
