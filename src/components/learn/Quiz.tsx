"use client";

import { useState } from "react";
import { SKILL_LABEL, type Question } from "@/lib/content";
import { sameAnswer } from "@/lib/content/answers";
import { canRecognize, listenOnce, phraseMatch, stopSpeaking } from "@/lib/learn/speech";
import { recordAnswer, useTutor } from "@/lib/learn/store";
import { pick, tutorFor } from "@/lib/tutors";
import type { LangCode } from "@/lib/content";
import { TutorAvatar, TutorBubble, tutorSay } from "@/components/tutor/Tutor";

export interface QuizResult {
  correct: number;
  total: number;
  pct: number;
  bySkill: Record<string, { correct: number; total: number }>;
}

/** Runs a list of questions (multiple choice, typing, word order) with instant feedback. */
export function Quiz({
  questions,
  onDone,
  lang,
  title,
  showContext = true,
  coach = true,
}: {
  questions: Question[];
  onDone: (r: QuizResult) => void;
  lang: string;
  title?: string;
  showContext?: boolean;
  /** Show the tutor reacting to each answer (off in exams). */
  coach?: boolean;
}) {
  const chosen = useTutor();
  const tutor = chosen.lang === lang ? chosen : tutorFor(lang as LangCode);
  const speak = (text: string, o: { rate?: number } = {}) => tutorSay(tutor, text, o);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [log, setLog] = useState<{ skill: string; ok: boolean }[]>([]);
  const [line, setLine] = useState("");
  const [rec, setRec] = useState<null | { stop: () => void }>(null);
  const [said, setSaid] = useState<null | { text: string; match: number }>(null);
  const [micErr, setMicErr] = useState<string | null>(null);
  const q = questions[idx];

  if (!q) {
    return <p className="text-sm text-muted">Sem questões para este filtro ainda.</p>;
  }

  async function check(ok: boolean, given: string) {
    setChecked(ok);
    // Free answers have no right version to train again.
    if (q.kind !== "speak" || !q.free) recordAnswer(q, ok, given);
    const said = ok ? pick(tutor.lines.right, idx) : pick(tutor.lines.wrong, idx);
    setLine(said);
    stopSpeaking();
    if (coach) await speak(said);
    if (q.audio) speak(q.audio, { rate: 0.9 });
  }

  function next() {
    const nextLog = [...log, { skill: q.skill, ok: Boolean(checked) }];
    setLog(nextLog);
    setPicked(null);
    setTyped("");
    setOrder([]);
    setChecked(null);
    setLine("");
    setSaid(null);
    setMicErr(null);
    if (idx + 1 < questions.length) setIdx(idx + 1);
    else {
      const correct = nextLog.filter((l) => l.ok).length;
      const bySkill: QuizResult["bySkill"] = {};
      for (const l of nextLog) {
        bySkill[l.skill] ??= { correct: 0, total: 0 };
        bySkill[l.skill].total++;
        if (l.ok) bySkill[l.skill].correct++;
      }
      onDone({ correct, total: nextLog.length, pct: Math.round((correct / nextLog.length) * 100), bySkill });
    }
  }

  const answerText =
    q.kind === "choice" ? q.options[q.answer] : q.answer;

  /** Spoken answers: record once, then score the transcript. */
  async function record() {
    if (q.kind !== "speak") return;
    if (rec) return rec.stop();
    setMicErr(null);
    try {
      const r = listenOnce();
      setRec(r);
      const timer = setTimeout(() => r.stop(), q.free ? 20000 : 9000);
      const { transcript } = await r.result;
      clearTimeout(timer);
      setRec(null);
      if (!transcript) return setMicErr("Não ouvi nada. Tente de novo, mais perto do microfone.");
      const match = q.free ? Math.min(100, Math.round((transcript.split(/\s+/).length / (q.minWords ?? 4)) * 100)) : phraseMatch(q.answer, transcript);
      setSaid({ text: transcript, match });
      check(q.free ? transcript.split(/\s+/).filter(Boolean).length >= (q.minWords ?? 4) : match >= 70, transcript);
    } catch (e) {
      setRec(null);
      setMicErr((e as Error).message === "not-allowed" ? "Permita o uso do microfone no navegador." : "Não deu para gravar agora.");
    }
  }

  const listenFirst = Boolean(q.audio) && (q.skill === "listening" || (q.skill === "pronunciation" && q.kind === "choice") || (q.kind === "speak" && q.free));

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{title ?? "Questão"} {idx + 1} de {questions.length}</span>
        <span className="rounded-full border border-line px-2 py-0.5">{SKILL_LABEL[q.skill]}{q.topic ? ` · ${q.topic}` : ""}</span>
      </div>
      <div className="bar mt-2"><span style={{ width: `${(idx / questions.length) * 100}%` }} /></div>

      {showContext && q.kind === "choice" && q.context && q.skill === "reading" && (
        <div lang={lang} className="mt-4 max-h-56 overflow-y-auto rounded-xl bg-bg p-4 text-sm leading-relaxed">{q.context}</div>
      )}

      <div className="mt-5">
        {listenFirst ? (
          <div className="flex items-center gap-3">
            {coach && <TutorAvatar tutor={tutor} size={56} />}
            <button className="btn-primary h-14 w-14 rounded-full p-0 text-xl" onClick={() => speak(q.audio!, { rate: 0.9 })} aria-label="Ouvir">▶</button>
            <button className="btn-ghost text-sm" onClick={() => speak(q.audio!, { rate: 0.6 })}>🐢 devagar</button>
            <p className="text-sm text-muted">{q.prompt}</p>
          </div>
        ) : (
          <p className={`font-semibold ${q.kind === "choice" && q.targetPrompt ? "text-xl" : "text-lg"}`} lang={q.kind === "choice" && q.targetPrompt ? lang : undefined}>
            {q.prompt}
            {q.audio && q.kind === "choice" && q.targetPrompt && (
              <button className="ml-2 align-middle text-sm text-accent" onClick={() => speak(q.audio!)} aria-label="Ouvir">🔊</button>
            )}
          </p>
        )}
        {q.kind === "choice" && q.context && q.skill !== "reading" && <p className="mt-1 text-sm text-muted">{q.context}</p>}
        {q.kind === "speak" && !q.free && q.skill === "pronunciation" && (
          <p lang={lang} className="mt-2 text-xl font-semibold">{q.answer} <button className="ml-1 align-middle text-sm text-accent" onClick={() => speak(q.answer, { rate: 0.85 })} aria-label="Ouvir o modelo">🔊</button></p>
        )}
      </div>

      {q.kind === "choice" && (
        <div className="mt-4 grid gap-2">
          {q.options.map((o, i) => {
            const state = checked === null ? (picked === i ? "border-accent" : "") : i === q.answer ? "border-good bg-good/10" : picked === i ? "border-bad bg-bad/10" : "opacity-60";
            return (
              <button key={i} disabled={checked !== null} onClick={() => { setPicked(i); check(i === q.answer, o); }} className={`option ${state}`} lang={q.skill === "vocab" && q.targetPrompt ? undefined : lang}>
                {o}
              </button>
            );
          })}
        </div>
      )}

      {q.kind === "type" && (
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (checked === null && typed.trim()) check(sameAnswer(typed, q.answer, q.skill === "listening" ? "" : lang), typed.trim()); }}>
          <input lang={lang} className="input" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={checked !== null} placeholder="Digite sua resposta" autoFocus aria-label="Sua resposta" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          {checked === null && <button className="btn-primary" disabled={!typed.trim()}>Checar</button>}
        </form>
      )}

      {q.kind === "order" && (
        <div className="mt-4">
          <div lang={lang} className="flex min-h-14 flex-wrap gap-2 rounded-xl border border-dashed border-line p-2">
            {order.map((wi, k) => (
              <button key={k} disabled={checked !== null} className="rounded-lg bg-accent px-3 py-1.5 text-sm text-accent-ink" onClick={() => setOrder(order.filter((_, j) => j !== k))}>{q.words[wi]}</button>
            ))}
          </div>
          <div lang={lang} className="mt-3 flex flex-wrap gap-2">
            {q.words.map((w, wi) => (
              <button key={wi} disabled={order.includes(wi) || checked !== null} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm disabled:opacity-30" onClick={() => setOrder([...order, wi])}>{w}</button>
            ))}
          </div>
          {checked === null && (
            <button className="btn-primary mt-3" disabled={order.length !== q.words.length} onClick={() => { const given = order.map((i) => q.words[i]).join(" "); check(sameAnswer(given, q.answer, lang), given); }}>Checar</button>
          )}
        </div>
      )}

      {q.kind === "speak" && (
        <div className="mt-4">
          {canRecognize() ? (
            checked === null && (
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={record} className={`btn-primary ${rec ? "bg-bad" : ""}`}>{rec ? "■ Parar" : "🎤 Gravar resposta"}</button>
                {q.free && <span className="text-sm text-muted">Responda em voz alta, com pelo menos {q.minWords ?? 4} palavras.</span>}
              </div>
            )
          ) : (
            checked === null && (
              <div className="rounded-xl bg-bg p-3 text-sm">
                <p className="text-muted">Este navegador não reconhece fala. Diga em voz alta, ouça o modelo e avalie você mesmo.</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn-ghost" onClick={() => speak(q.answer, { rate: 0.85 })}>🔊 Ouvir modelo</button>
                  <button className="btn-ghost" onClick={() => check(true, "")}>Falei certo</button>
                  <button className="btn-ghost" onClick={() => check(false, "")}>Preciso treinar</button>
                </div>
              </div>
            )
          )}
          {said && (
            <p className="mt-3 text-sm">Você disse: <i lang={lang}>“{said.text}”</i>{!q.free && <> · {said.match}% igual</>}</p>
          )}
          {micErr && <p className="mt-2 text-sm text-bad">{micErr}</p>}
          {checked !== null && (
            <p className="mt-2 text-sm">{q.free ? "Exemplo de resposta" : "Modelo"}: <b lang={lang}>{q.answer}</b> <button className="text-accent" onClick={() => speak(q.answer, { rate: 0.85 })} aria-label="Ouvir">🔊</button></p>
          )}
        </div>
      )}

      {checked !== null && coach && (
        <div className="mt-4">
          <TutorBubble tutor={tutor} mood={checked ? "cheer" : "concerned"} tone={checked ? "good" : "bad"} say={line || undefined}>
            {!checked && q.kind !== "speak" && <p>A resposta certa é <b lang={lang}>{answerText}</b>.</p>}
            {!checked && q.kind === "speak" && <p>{q.free ? "Tente uma frase mais completa." : "Ouça o modelo e tente de novo depois."}</p>}
            {q.explain && <p className="text-muted">{q.explain}</p>}
            {checked && !q.explain && <p className="text-muted">Isso! Continue assim.</p>}
          </TutorBubble>
          <button className="btn-primary mt-3" onClick={next} autoFocus>{idx + 1 < questions.length ? "Próxima" : "Ver resultado"}</button>
        </div>
      )}

      {checked !== null && !coach && (
        <div className={`mt-4 rounded-xl p-4 text-sm ${checked ? "bg-good/10" : "bg-bad/10"}`} role="status">
          <p className="font-semibold">{checked ? "✓ Isso!" : "✗ Quase."}</p>
          {!checked && <p className="mt-1">Resposta: <b lang={lang}>{answerText}</b></p>}
          {q.explain && <p className="mt-1 text-muted">{q.explain}</p>}
          <button className="btn-primary mt-3" onClick={next} autoFocus>{idx + 1 < questions.length ? "Próxima" : "Ver resultado"}</button>
        </div>
      )}
    </div>
  );
}
