"use client";

import Link from "next/link";
import { useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { Quiz, type QuizResult } from "@/components/learn/Quiz";
import { TutorBubble, tutorSay } from "@/components/tutor/Tutor";
import { LANG_BY_CODE, questionBank, type Question } from "@/lib/content";
import { MASTERED, dueMistakes, isMastered, isOpen, patterns, toQuestion, type Mistake } from "@/lib/learn/mistakes";
import { addXp, forgetMistake, useTutor, type LearnerState } from "@/lib/learn/store";

const ROUND = 10;

export default function Mistakes() {
  return <RequireStart>{(s) => <View s={s} key={s.lang} />}</RequireStart>;
}

function when(due: number, now: number): string {
  if (due <= now) return "pronto para treinar";
  const days = Math.round((due - now) / 86_400_000);
  return days < 1 ? "volta em alguns minutos" : days === 1 ? "volta amanhã" : `volta em ${days} dias`;
}

function View({ s }: { s: LearnerState }) {
  const tutor = useTutor();
  const lang = LANG_BY_CODE[s.lang];
  const [now, setNow] = useState(() => Date.now());
  const [round, setRound] = useState<Question[] | null>(null);
  const [res, setRes] = useState<QuizResult | null>(null);
  const [tab, setTab] = useState<"open" | "done">("open");
  const [topic, setTopic] = useState<string | null>(null);

  const all = s.mistakes ?? [];
  const open = all.filter(isOpen);
  const done = all.filter(isMastered);
  const due = dueMistakes(all, now);
  const top = patterns(all).slice(0, 5);
  const list = (tab === "open" ? open : done).filter((m) => !topic || m.topic === topic);

  function start() {
    const t = Date.now();
    setNow(t);
    setRes(null);
    setRound(dueMistakes(all, t).slice(0, ROUND).map((m) => toQuestion(m, s.lang)));
  }

  function finish(r: QuizResult) {
    addXp(r.correct * 3);
    setRes(r);
    setRound(null);
    setNow(Date.now());
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name}</p>
      <h1 className="h1 mt-2">Caderno de erros</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Tudo o que você errou nos exercícios, na conversa e na escrita fica aqui. Cada erro volta em 1, 3 e 7 dias, e só sai quando você acerta {MASTERED} vezes seguidas.
      </p>

      {round ? (
        <section className="card mt-6 max-w-2xl" aria-label="Treino">
          <Quiz questions={round} lang={s.lang} title="Erro" onDone={finish} />
          <button className="mt-4 text-sm text-muted underline" onClick={() => { setRound(null); setNow(Date.now()); }}>Parar por aqui</button>
        </section>
      ) : all.length === 0 || (open.length === 0 && done.length === 0) ? (
        <TutorBubble className="mt-6 max-w-2xl" tutor={tutor} size={96} title={tutor.name}>
          <p>Seu caderno está vazio. Faça uma lição ou converse comigo: quando você errar, eu anoto aqui e a gente treina junto.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/curso" className="chip chip-on">Fazer uma lição</Link>
            <Link href="/conversar" className="chip">💬 Conversar</Link>
          </div>
        </TutorBubble>
      ) : (
        <>
          <TutorBubble className="mt-6" tutor={tutor} size={96} mood={res && res.pct >= 70 ? "cheer" : "idle"} title={tutor.name}>
            {res && <p className="font-semibold">Você acertou {res.correct} de {res.total}. {res.pct >= 70 ? "Está fixando!" : "Os que faltaram voltam em 10 minutos."}</p>}
            <p>
              {due.length > 0
                ? `${due.length === 1 ? "Há 1 erro pronto" : `Há ${due.length} erros prontos`} para treinar. ${top[0] ? `O que mais pesa agora é ${top[0].topic}.` : ""}`
                : "Nada para treinar agora. Eu trago cada erro de volta na hora certa."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {due.length > 0 && <button className="btn-primary py-2 text-sm" onClick={start}>Treinar {Math.min(ROUND, due.length)} agora</button>}
              <Link href="/conversar" className="btn-ghost py-2 text-sm">Praticar conversando</Link>
            </div>
          </TutorBubble>

          <dl className="mt-6 grid grid-cols-3 gap-3">
            {([["Para treinar", due.length], ["Em treino", open.length], ["Dominados", done.length]] as const).map(([k, v]) => (
              <div key={k} className="card flex flex-col-reverse p-4"><dt className="text-xs text-muted">{k}</dt><dd className="text-2xl font-black">{v}</dd></div>
            ))}
          </dl>

          {top.length > 0 && (
            <section className="card mt-6" aria-labelledby="padroes">
              <h2 id="padroes" className="font-semibold">Onde você mais erra</h2>
              <ul className="mt-4 space-y-3">
                {top.map((p) => {
                  const q = questionBank(s.lang).find((x) => x.topic === p.topic);
                  return (
                    <li key={p.topic}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                        <button className="font-medium hover:text-accent" aria-pressed={topic === p.topic} onClick={() => { setTab("open"); setTopic(topic === p.topic ? null : p.topic); }}>{p.topic}</button>
                        <span className="text-muted">
                          {p.errors} {p.errors === 1 ? "erro" : "erros"}
                          {q && <> · <Link className="text-accent" href={`/biblioteca?aba=questoes&habilidade=${q.skill}&assunto=${encodeURIComponent(p.topic)}`}>mais questões →</Link></>}
                        </span>
                      </div>
                      <div className="bar mt-1.5"><span style={{ width: `${(p.errors / top[0].errors) * 100}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <button aria-pressed={tab === "open"} className={`chip ${tab === "open" ? "chip-on" : ""}`} onClick={() => setTab("open")}>Em treino ({open.length})</button>
            <button aria-pressed={tab === "done"} className={`chip ${tab === "done" ? "chip-on" : ""}`} onClick={() => { setTab("done"); setTopic(null); }}>Dominados ({done.length})</button>
            {topic && <button className="chip" onClick={() => setTopic(null)}>{topic} ✕</button>}
          </div>
          {list.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{tab === "done" ? "Nenhum erro dominado ainda. Continue treinando." : "Nenhum erro em treino. Muito bem!"}</p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {list.map((m) => <Item key={m.id} m={m} lang={s.lang} now={now} onSay={(t) => tutorSay(tutor, t, { rate: 0.85 })} />)}
            </ul>
          )}
        </>
      )}
    </main>
  );
}

function Item({ m, lang, now, onSay }: { m: Mistake; lang: string; now: number; onSay: (t: string) => void }) {
  // Meaning questions are answered in Portuguese: read the original expression, not the translation.
  const spoken = m.question ? m.question.audio ?? (m.prompt ? null : m.correction) : m.correction;
  return (
    <li className="card flex flex-col p-4 text-sm">
      <p className="text-xs text-muted">{m.topic}{m.count > 1 ? ` · errou ${m.count} vezes` : ""}</p>
      {m.prompt && <p className="mt-1 text-muted">{m.prompt}</p>}
      {m.original && <p className="mt-1"><s className="text-bad">{m.original}</s></p>}
      <p className="mt-0.5">
        <b className="text-good">{m.correction}</b>
        {spoken && <button className="ml-2 text-accent" lang={lang} onClick={() => onSay(spoken)} aria-label={`Ouvir: ${spoken}`}>🔊</button>}
      </p>
      {m.explain && <p className="mt-2 flex-1 text-muted">{m.explain}</p>}
      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <span>{isMastered(m) ? "dominado ✓" : `${m.stage}/${MASTERED} acertos · ${when(m.due, now)}`}</span>
        {isOpen(m) && <button className="underline" onClick={() => forgetMistake(m.id)}>Tirar do caderno</button>}
      </div>
    </li>
  );
}
