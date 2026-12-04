"use client";

import { useLearner } from "@/lib/learn/store";
import type { Cefr } from "@/lib/curriculum";

const LABEL = { LOCKED: "Bloqueado", IN_PROGRESS: "Em andamento", EXAM_READY: "Exame liberado", PASSED: "Concluído" } as const;

export function LevelStatusBadge({ level }: { level: Cefr }) {
  const s = useLearner();
  if (!s || !s.onboarded) return null;
  const st = s.progress[level].status;
  const tone = st === "PASSED" ? "text-good border-good/40" : st === "EXAM_READY" ? "text-accent border-accent" : st === "IN_PROGRESS" ? "text-ink border-ink/30" : "text-muted border-line";
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone}`}>{LABEL[st]}</span>;
}
