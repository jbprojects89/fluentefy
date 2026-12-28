"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { SpeakItem } from "@/components/learn/SpeakItem";
import { WritingBox } from "@/components/learn/WritingBox";
import { tutorSay } from "@/components/tutor/Tutor";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE, type Phrase } from "@/lib/content";
import { bare, cardFor, missionsFor, pickChunks, storyFor, tellingSeconds, tonesFor } from "@/lib/learn/create";
import { addXp, reviewCard, useTutor, type LearnerState } from "@/lib/learn/store";

const STEPS = ["Ouvir e atuar", "Lembrar em 5 segundos", "Criar a sua frase", "Contar 3 vezes"] as const;

export default function Create() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const [seed, setSeed] = useState(() => String(Date.now()));
  return <Round key={`${s.lang}-${seed}`} s={s} seed={seed} onAgain={() => setSeed(String(Date.now()))} />;
}

function Round({ s, seed, onAgain }: { s: LearnerState; seed: string; onAgain: () => void }) {
  const lang = LANG_BY_CODE[s.lang];
  // Frozen for the round: practice changes the profile while it runs.
  const [chunks] = useState(() => pickChunks(s.lang, s.level, seed));
  const [step, setStep] = useState(0);
  const top = useRef<HTMLHeadingElement>(null);

  function next() {
    setStep(step + 1);
    top.current?.focus();
    if (step === STEPS.length - 1) addXp(10);
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]}</p>
      <h1 className="h1 mt-2">Criar e falar</h1>
      <p className="mt-2 text-muted">Quatro expressões saem do ouvido e viram frases suas. Leva uns 15 minutos.</p>
      <ol className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((x, i) => (
          <li key={x} aria-current={i === step ? "step" : undefined} className={`rounded-xl border p-3 text-sm ${i === step ? "border-accent bg-soft font-semibold" : i < step ? "border-good/60" : "border-line text-muted"}`}>
            {i < step ? "✓" : `${i + 1}.`} {x}
          </li>
        ))}
      </ol>
      <h2 ref={top} tabIndex={-1} className="mt-8 text-xl font-bold outline-none">{STEPS[step] ?? "Rodada completa"}</h2>
      <div className="mt-3">
        {step === 0 && <Act chunks={chunks} s={s} seed={seed} onNext={next} />}
        {step === 1 && <Recall chunks={chunks} s={s} onNext={next} />}
        {step === 2 && <Make chunks={chunks} s={s} seed={seed} onNext={next} />}
        {step === 3 && <Tell s={s} seed={seed} chunks={chunks} onNext={next} />}
        {step === 4 && (
          <div className="card">
            <p>Você ouviu, lembrou, criou e contou usando {chunks.length} expressões. +10 XP</p>
            <p className="mt-1 text-sm text-muted">Amanhã, tente dizer as mesmas frases sem abrir o app.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-primary" onClick={onAgain}>Outras expressões</button>
              <Link href="/conversar" className="btn-ghost">Usar com o professor</Link>
              <Link href="/plano" className="btn-ghost">Voltar ao plano</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Act({ chunks, s, seed, onNext }: { chunks: Phrase[]; s: LearnerState; seed: string; onNext: () => void }) {
  return (
    <>
      <p className="text-sm text-muted">Ouça, imagine uma cena em que você diria isso e repita nos três tons, em voz alta.</p>
      <ul className="mt-4 space-y-4">
        {chunks.map((p) => (
          <li key={p.t}>
            <SpeakItem text={bare(p.t)} translation={p.pt} rom={p.rom} lang={s.lang} />
            <p className="mt-1.5 flex flex-wrap gap-2 px-1 text-sm">
              {tonesFor(seed + p.t).map((t) => <span key={t} className="text-muted">🎭 {t}</span>)}
            </p>
          </li>
        ))}
      </ul>
      <button className="btn-primary mt-5" onClick={onNext}>Já repeti, quero o desafio</button>
    </>
  );
}

const LIMIT = 5;

function Recall({ chunks, s, onNext }: { chunks: Phrase[]; s: LearnerState; onNext: () => void }) {
  const tutor = useTutor();
  // Chunks the learner missed go back to the end of the line until they come out.
  const [queue, setQueue] = useState(chunks);
  const [left, setLeft] = useState(LIMIT);
  const [open, setOpen] = useState(false);
  const [graded, setGraded] = useState<string[]>([]);
  const p = queue[0];
  const shown = open || left <= 0;

  useEffect(() => {
    if (!p || shown) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [p, left, shown]);

  if (!p) {
    return (
      <div className="card">
        <p>Todas saíram. Agora elas precisam virar suas.</p>
        <button className="btn-primary mt-4" onClick={onNext}>Criar minhas frases</button>
      </div>
    );
  }

  function answer(ok: boolean) {
    // Only the first try counts for spaced repetition.
    const card = cardFor(s.cards, p);
    if (card && !graded.includes(p.t)) reviewCard(card.id, ok ? 2 : 0);
    setGraded([...graded, p.t]);
    setQueue(ok ? queue.slice(1) : [...queue.slice(1), p]);
    setLeft(LIMIT);
    setOpen(false);
  }

  return (
    <div className="card text-center">
      <p className="text-sm text-muted">Diga em voz alta antes que apareça. Faltam {queue.length}.</p>
      <p className="mt-4 text-2xl font-bold">{p.pt}</p>
      {shown ? (
        <>
          <p lang={s.lang} className="mt-4 text-xl font-semibold text-accent" role="status">{bare(p.t)}</p>
          {p.rom && <p className="text-sm text-muted">{p.rom}</p>}
          <button className="mt-1 text-sm text-accent" onClick={() => tutorSay(tutor, bare(p.t))}>🔊 Ouvir</button>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button className="btn-ghost" onClick={() => answer(false)}>Ainda não saiu</button>
            <button className="btn-primary" onClick={() => answer(true)}>Consegui dizer</button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 text-5xl font-black" aria-hidden="true">{left}</p>
          <button className="btn-ghost mt-5" onClick={() => setOpen(true)}>Já disse, mostrar</button>
        </>
      )}
    </div>
  );
}

function Make({ chunks, s, seed, onNext }: { chunks: Phrase[]; s: LearnerState; seed: string; onNext: () => void }) {
  const [i, setI] = useState(0);
  const missions = missionsFor(s.level, seed);
  const p = chunks[i];
  const last = i === chunks.length - 1;
  return (
    <>
      <p className="text-sm text-muted">Nada de tradução palavra por palavra: escreva algo que você diria de verdade. Errar aqui é o objetivo, porque a correção vai para o seu caderno.</p>
      <div className="card mt-4">
        <p className="text-sm text-muted">Expressão {i + 1} de {chunks.length}</p>
        <p lang={s.lang} className="text-lg font-semibold">{bare(p.t)}</p>
        <p className="mb-4 text-sm text-muted">{p.pt}</p>
        <WritingBox key={p.t} lang={s.lang} level={s.level} prompt={`${missions[i % missions.length]} Use a expressão acima.`} mustUse={bare(p.t)} />
      </div>
      <button className="btn-primary mt-5" onClick={() => (last ? onNext() : setI(i + 1))}>{last ? "Contar em voz alta" : "Próxima expressão"}</button>
    </>
  );
}

function Tell({ s, seed, chunks, onNext }: { s: LearnerState; seed: string; chunks: Phrase[]; onNext: () => void }) {
  const times = tellingSeconds(s.level);
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const done = round >= times.length;

  useEffect(() => {
    if (left === null) return;
    const t = setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      setLeft(null);
      setRound((r) => r + 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <div className="card">
      <p className="text-sm text-muted">Conte a mesma história três vezes, com um pouco menos de tempo a cada vez. Não troque a história: é a repetição que solta a fala.</p>
      <p className="mt-4 text-lg font-semibold">{storyFor(s.level, seed)}</p>
      <p className="mt-1 text-sm text-muted">Use pelo menos uma: {chunks.map((c, i) => <span key={c.t}>{i > 0 && " · "}<span lang={s.lang}>{bare(c.t)}</span></span>)}</p>
      <ol className="mt-4 flex gap-2">
        {times.map((t, i) => (
          <li key={i} className={`flex-1 rounded-xl border p-3 text-center text-sm ${i === round ? "border-accent" : i < round ? "border-good/60" : "border-line text-muted"}`}>{i < round ? "✓ " : ""}{i + 1}ª vez<br /><b>{t} s</b></li>
        ))}
      </ol>
      {left !== null && <p className="mt-5 text-center text-5xl font-black" role="timer">{left}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        {!done && left === null && <button className="btn-primary" onClick={() => setLeft(times[round])}>{round === 0 ? "Começar a contar" : "Contar de novo"}</button>}
        {left !== null && <button className="btn-ghost" onClick={() => { setLeft(null); setRound(round + 1); }}>Terminei antes</button>}
        {left === null && <button className={done ? "btn-primary" : "btn-ghost"} onClick={onNext}>{done ? "Concluir rodada" : "Pular"}</button>}
        {done && <Link href="/gravacoes" className="btn-ghost">Gravar uma versão</Link>}
      </div>
    </div>
  );
}
