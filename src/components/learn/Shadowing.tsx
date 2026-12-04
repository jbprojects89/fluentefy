"use client";

import { useState } from "react";
import { SHADOWING } from "@/lib/learn/content";
import { recordInteraction, type LearnerState } from "@/lib/learn/store";
import { canRecognize, listenOnce, phraseMatch, speak } from "@/lib/learn/speech";

export function Shadowing({ s }: { s: LearnerState }) {
  const phrases = SHADOWING[s.level];
  const [i, setI] = useState(0);
  const [rec, setRec] = useState<null | { stop: () => void }>(null);
  const [res, setRes] = useState<null | { said: string; match: number; clarity: number }>(null);
  const [err, setErr] = useState<string | null>(null);
  const phrase = phrases[i % phrases.length];

  async function record() {
    setErr(null);
    setRes(null);
    try {
      const r = listenOnce();
      setRec(r);
      const { transcript, confidence, seconds } = await r.result;
      setRec(null);
      if (!transcript) {
        setErr("Não ouvi nada. Fale mais perto do microfone.");
        return;
      }
      const match = phraseMatch(phrase, transcript);
      // clarity: recognizer confidence weighted by how much of the target was understood
      const clarity = Math.round(confidence * 100 * 0.5 + match * 0.5);
      setRes({ said: transcript, match, clarity });
      recordInteraction({ clarity, speakingSeconds: Math.min(seconds, 30) });
    } catch (e) {
      setRec(null);
      setErr(`Microfone indisponível (${(e as Error).message}).`);
    }
  }

  return (
    <section id="pronuncia" className="card scroll-mt-20" aria-labelledby="shadow">
      <h2 id="shadow" className="font-semibold">Pronúncia · shadowing</h2>
      <p className="mt-1 text-sm text-muted">Ouça, repita junto imitando o ritmo e grave. Conta para clareza fonética e minutos de fala.</p>
      <p lang="en" className="mt-5 text-center text-2xl font-semibold">{phrase}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button className="btn-ghost" onClick={() => speak(phrase, { rate: 0.7 })}>🐢 Lento</button>
        <button className="btn-ghost" onClick={() => speak(phrase, { rate: 1 })}>▶ Natural</button>
        {canRecognize() ? (
          <button className="btn-primary" onClick={() => (rec ? rec.stop() : record())}>
            {rec ? "■ Parar" : "🎤 Gravar"}
          </button>
        ) : (
          <span className="self-center text-xs text-muted">Gravação disponível no Chrome, Edge e Safari.</span>
        )}
      </div>
      {res && (
        <div className="mt-4 rounded-xl bg-bg p-4 text-sm" aria-live="polite">
          <p>Você disse: <span lang="en" className="font-medium">“{res.said}”</span></p>
          <p className="mt-1">Correspondência <b className={res.match >= 80 ? "text-good" : "text-bad"}>{res.match}%</b> · Clareza <b>{res.clarity}%</b></p>
          <button className="mt-2 text-accent underline" onClick={() => { setI(i + 1); setRes(null); }}>Próxima frase →</button>
        </div>
      )}
      {err && <p className="mt-3 text-sm text-bad">{err}</p>}
    </section>
  );
}
