"use client";

import { useState } from "react";
import { canRecognize, listenOnce, phraseMatch } from "@/lib/learn/speech";
import { recordInteraction, recordSkill, useTutor } from "@/lib/learn/store";
import { tutorFor } from "@/lib/tutors";
import type { LangCode } from "@/lib/content";
import { TutorAvatar, tutorSay } from "@/components/tutor/Tutor";

/** Listen → record → compare. Scores word match (speaking) and recognizer confidence (pronunciation). */
export function SpeakItem({ text, translation, lang, rom }: { text: string; translation?: string; lang: string; rom?: string }) {
  const [rec, setRec] = useState<null | { stop: () => void }>(null);
  const [res, setRes] = useState<null | { said: string; match: number; clarity: number }>(null);
  const [err, setErr] = useState<string | null>(null);
  const chosen = useTutor();
  const tutor = chosen.lang === lang ? chosen : tutorFor(lang as LangCode);
  const speak = (t: string, o: { rate?: number } = {}) => tutorSay(tutor, t, o);

  async function go() {
    if (rec) return rec.stop();
    setErr(null);
    try {
      const r = listenOnce();
      setRec(r);
      const timer = setTimeout(() => r.stop(), 9000);
      const { transcript, confidence, seconds } = await r.result;
      clearTimeout(timer);
      setRec(null);
      if (!transcript) return setErr("Não ouvi nada. Tente de novo, mais perto do microfone.");
      const match = phraseMatch(text, transcript);
      const clarity = Math.round((confidence || 0.7) * 100);
      setRes({ said: transcript, match, clarity });
      if (match >= 85) tutorSay(tutor, tutor.lines.right[match % tutor.lines.right.length]);
      else tutorSay(tutor, tutor.lines.almost).then(() => tutorSay(tutor, text, { rate: 0.8 }));
      recordSkill("speaking", match, 4);
      recordInteraction({ clarity, speakingSeconds: Math.min(seconds, 30) });
    } catch (e) {
      setRec(null);
      setErr((e as Error).message === "not-allowed" ? "Permita o uso do microfone no navegador." : "Não deu para gravar agora.");
    }
  }

  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex items-start gap-3">
        <button className="relative h-12 w-11 shrink-0 overflow-hidden rounded-full bg-soft" onClick={() => speak(text, { rate: 0.85 })} aria-label={`Ouvir ${tutor.name} falar`} title={`Ouvir ${tutor.name}`}>
          <span className="absolute -left-1 top-0"><TutorAvatar tutor={tutor} mood={res ? (res.match >= 85 ? "happy" : "concerned") : rec ? "listening" : "idle"} size={50} /></span>
        </button>
        <div className="min-w-0 flex-1">
          <p lang={lang} className="font-semibold">{text}</p>
          {rom && <p className="text-xs text-muted">{rom}</p>}
          {translation && <p className="text-sm text-muted">{translation}</p>}
        </div>
        {canRecognize() ? (
          <button onClick={go} className={`btn-ghost shrink-0 ${rec ? "border-bad text-bad" : ""}`} aria-label={rec ? "Parar gravação" : "Gravar"}>{rec ? "■ parar" : "🎤 falar"}</button>
        ) : (
          <span className="shrink-0 text-xs text-muted">Use o Chrome para gravar</span>
        )}
      </div>
      {res && (
        <div className="mt-3 rounded-lg bg-bg p-3 text-sm" role="status">
          <p>Você disse: <i lang={lang}>“{res.said}”</i></p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div><p className="text-xs text-muted">Correspondência</p><div className="bar mt-1"><span style={{ width: `${res.match}%` }} /></div><p className="mt-0.5 text-xs font-semibold">{res.match}%</p></div>
            <div><p className="text-xs text-muted">Clareza</p><div className="bar mt-1"><span style={{ width: `${res.clarity}%` }} /></div><p className="mt-0.5 text-xs font-semibold">{res.clarity}%</p></div>
          </div>
          <p className="mt-2 text-xs text-muted">{res.match >= 85 ? "Excelente! Soou natural." : res.match >= 60 ? "Bom. Ouça de novo e repita as palavras que faltaram." : "Ouça devagar (0,6×) e tente frase por frase."}</p>
        </div>
      )}
      {err && <p className="mt-2 text-sm text-bad">{err}</p>}
    </div>
  );
}
