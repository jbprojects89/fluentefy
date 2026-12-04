"use client";

import { useMemo, useState } from "react";
import { SHADOWING } from "@/lib/learn/content";
import { recordInteraction, type LearnerState } from "@/lib/learn/store";
import { speak } from "@/lib/learn/speech";
import { CEFR } from "@/lib/curriculum";

/** Listening micro-exercise: hear one sentence at natural speed, pick it among similar ones. */
export function ListeningCheck({ s }: { s: LearnerState }) {
  const pool = useMemo(() => {
    const i = CEFR.indexOf(s.level);
    return [...SHADOWING[s.level], ...SHADOWING[CEFR[Math.max(0, i - 1)]]];
  }, [s.level]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const options = useMemo(() => {
    const start = (round * 3) % pool.length;
    return [0, 1, 2].map((k) => pool[(start + k) % pool.length]);
  }, [round, pool]);
  const answer = round % 3;

  function choose(k: number) {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === answer;
    const next = { ok: score.ok + (ok ? 1 : 0), total: score.total + 1 };
    setScore(next);
    if (next.total % 5 === 0) recordInteraction({ listening: Math.round((next.ok / next.total) * 100) });
  }

  return (
    <section className="card" aria-labelledby="listen">
      <div className="flex items-baseline justify-between">
        <h2 id="listen" className="font-semibold">Escuta ativa</h2>
        <span className="text-sm text-muted">{score.ok}/{score.total}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Ouça e escolha a frase exata. A cada 5 respostas, sua nota de listening é atualizada.</p>
      <div className="mt-4 flex gap-2">
        <button className="btn-primary" onClick={() => speak(options[answer], { rate: 1.05 })}>▶ Ouvir</button>
        <button className="btn-ghost" onClick={() => speak(options[answer], { rate: 0.75 })}>🐢</button>
      </div>
      <div className="mt-4 grid gap-2">
        {options.map((o, k) => (
          <button key={k} lang="en" onClick={() => choose(k)}
            className={`option text-sm ${picked !== null && k === answer ? "border-good" : ""} ${picked === k && k !== answer ? "border-bad" : ""}`}>
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <button className="mt-3 text-sm text-accent underline" onClick={() => { setPicked(null); setRound(round + 1); }}>Próxima →</button>
      )}
    </section>
  );
}
