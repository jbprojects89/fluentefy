"use client";

import { useMemo, useState } from "react";
import { MODULE_BY_LEVEL, CEFR_LABEL, type Cefr } from "@/lib/curriculum";
import { recordFinalExam, type LearnerState } from "@/lib/learn/store";
import { pickQuestions, LANG_BY_CODE } from "@/lib/content";
import { Quiz } from "./Quiz";

/** Final exam: 20 questions at the learner's level from the language's question bank. */
export function FinalExam({ s, onClose }: { s: LearnerState; onClose: () => void }) {
  const level: Cefr = s.level;
  const [seed] = useState(() => `final-${Date.now()}`);
  const questions = useMemo(() => pickQuestions(s.lang, { level, count: 20, seed }), [s.lang, level, seed]);
  const [result, setResult] = useState<null | { score: number; passed: boolean; next: Cefr | null }>(null);
  const min = MODULE_BY_LEVEL[level].milestones.examPct;

  return (
    <div role="dialog" aria-modal="true" aria-label={`Exame final ${CEFR_LABEL[level]}`} className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-6 sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Exame final · {LANG_BY_CODE[s.lang].name} {CEFR_LABEL[level]} · mínimo {min}%</p>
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
            <Quiz coach={false} questions={questions} lang={s.lang} onDone={(r) => setResult({ score: r.pct, ...recordFinalExam(r.pct) })} />
          </div>
        )}
      </div>
    </div>
  );
}
