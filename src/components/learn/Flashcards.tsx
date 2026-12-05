"use client";

import { useMemo, useState } from "react";
import { reviewCard, type LearnerState } from "@/lib/learn/store";
import { dueCards, retention, TARGET_RETENTION, type Grade } from "@/lib/learn/srs";
import { speak } from "@/lib/learn/speech";

const GRADES: { g: Grade; label: string; tone: string }[] = [
  { g: 0, label: "Errei", tone: "text-bad" },
  { g: 1, label: "Difícil", tone: "" },
  { g: 2, label: "Bom", tone: "" },
  { g: 3, label: "Fácil", tone: "text-good" },
];

export function Flashcards({ s, reverse = false }: { s: LearnerState; reverse?: boolean }) {
  // Snapshot the queue when the session starts so cards don't jump while grading.
  const [now] = useState(() => Date.now());
  const queue = useMemo(() => dueCards(s.cards, s.reviewLog, now).map((c) => c.id), [s.cards, s.reviewLog, now]);
  const [flipped, setFlipped] = useState(false);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const remaining = queue.filter((id) => !doneIds.includes(id));
  const card = s.cards.find((c) => c.id === remaining[0]);
  const ret = retention(s.reviewLog);

  function grade(g: Grade) {
    if (!card) return;
    reviewCard(card.id, g);
    setDoneIds((d) => [...d, card.id]); // "Errei" volta em 10 minutos, na próxima sessão
    setFlipped(false);
  }

  return (
    <section id="revisao" className="card scroll-mt-20" aria-labelledby="srs">
      <div className="flex items-baseline justify-between">
        <h2 id="srs" className="font-semibold">{reverse ? "Reverso: português → idioma" : "Revisão espaçada"}</h2>
        <span className="text-sm text-muted">{remaining.length} hoje · {s.cards.length} no baralho</span>
      </div>
      <p className={`mt-1 text-xs ${ret.rate !== null && ret.rate < TARGET_RETENTION ? "text-bad" : "text-muted"}`}>
        Retenção (30 dias): {ret.rate === null ? `calibrando (${ret.reviews}/10 revisões)` : `${Math.round(ret.rate * 100)}%`} · meta ≥ 85%
        {ret.rate !== null && ret.rate < TARGET_RETENTION && " · intervalos encurtados e menos cartões novos"}
      </p>

      {!card ? (
        <div className="mt-6 rounded-xl border border-dashed border-line p-8 text-center">
          <p className="font-medium">Tudo revisado por hoje ✓</p>
          <p className="mt-1 text-sm text-muted">Novos cartões entram pelas lições, pelo hub e pelas correções do tutor. Enquanto isso, treine nos outros modos.</p>
        </div>
      ) : (
        <div className="mt-5">
          <button
            onClick={() => setFlipped((f) => !f)}
            className="flex min-h-44 w-full flex-col items-center justify-center rounded-xl border border-line bg-bg p-6 text-center"
            aria-label={flipped ? "Ocultar resposta" : "Mostrar resposta"}
          >
            <span lang={reverse ? undefined : s.lang} className="text-xl font-semibold">{reverse ? card.back : card.front}</span>
            {card.ipa && !reverse && <span className="mt-1 text-sm text-muted">{card.ipa}</span>}
            {flipped ? (
              <>
                <span lang={reverse ? s.lang : undefined} className="mt-4 text-lg text-accent">{reverse ? card.front : card.back}</span>
                {card.example && <span lang={s.lang} className="mt-2 text-sm text-muted">“{card.example}”</span>}
              </>
            ) : (
              <span className="mt-4 text-sm text-muted">Tente lembrar · toque para ver</span>
            )}
          </button>
          <div className="mt-3 flex justify-center">
            <button className="text-sm text-muted underline" onClick={() => speak(card.example ?? card.front, { rate: 0.85 })}>▶ ouvir</button>
          </div>
          {flipped && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {GRADES.map((g) => (
                <button key={g.g} onClick={() => grade(g.g)} className={`btn-ghost px-2 ${g.tone}`}>{g.label}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
