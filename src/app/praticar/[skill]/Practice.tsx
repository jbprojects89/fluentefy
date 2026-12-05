"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { Quiz, type QuizResult } from "@/components/learn/Quiz";
import { SpeakItem } from "@/components/learn/SpeakItem";
import { WritingBox } from "@/components/learn/WritingBox";
import { CEFR_LABEL, CEFR } from "@/lib/curriculum";
import { LANG_BY_CODE, pack, pickQuestions, shuffle, levelIndex, type Question, type Reading } from "@/lib/content";
import { recordSkill, type LearnerState } from "@/lib/learn/store";
import { speak, stopSpeaking } from "@/lib/learn/speech";
import type { PracticeSkill } from "./skills";

const TITLES: Record<PracticeSkill, { icon: string; name: string }> = {
  listening: { icon: "🎧", name: "Listening" },
  speaking: { icon: "🗣️", name: "Speaking" },
  pronuncia: { icon: "👄", name: "Pronúncia" },
  reading: { icon: "📖", name: "Reading" },
  writing: { icon: "✍️", name: "Writing" },
};

export default function Practice({ skill }: { skill: PracticeSkill }) {
  return <RequireStart>{(s) => <View s={s} skill={skill} />}</RequireStart>;
}

function View({ s, skill }: { s: LearnerState; skill: PracticeSkill }) {
  const t = TITLES[skill];
  const lang = LANG_BY_CODE[s.lang];
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 lg:py-10">
      <Link href="/praticar" className="text-sm text-muted">← Praticar</Link>
      <p className="eyebrow mt-4">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]}</p>
      <h1 className="h1 mt-1">{t.icon} {t.name}</h1>
      <div className="mt-6">
        {skill === "listening" && <Listening s={s} />}
        {skill === "speaking" && <Speaking s={s} />}
        {skill === "pronuncia" && <Pronunciation s={s} />}
        {skill === "reading" && <ReadingPractice s={s} />}
        {skill === "writing" && <Writing s={s} />}
      </div>
    </main>
  );
}

function Result({ r, onAgain, label }: { r: QuizResult; onAgain: () => void; label: string }) {
  return (
    <div className="card text-center">
      <p className="text-5xl font-black">{r.pct}%</p>
      <p className="mt-1 text-muted">{r.correct} de {r.total} · {label}</p>
      <button className="btn-primary mt-5" onClick={onAgain}>Outra rodada</button>
    </div>
  );
}

function Listening({ s }: { s: LearnerState }) {
  const [round, setRound] = useState(0);
  const [kind, setKind] = useState<"escolha" | "ditado">("escolha");
  const [res, setRes] = useState<QuizResult | null>(null);
  const cjk = LANG_BY_CODE[s.lang].script === "cjk";
  const qs = useMemo<Question[]>(() => {
    const seed = `lis-${round}-${s.lang}`;
    if (kind === "escolha") return pickQuestions(s.lang, { skill: "listening", level: s.level, count: 10, seed });
    return shuffle(pack(s.lang).phrases.filter((p) => p.ex && levelIndex(p.level) <= Math.max(1, levelIndex(s.level))), seed)
      .slice(0, 8)
      .map((p, i) => ({ id: `dict-${i}`, kind: "type" as const, skill: "listening" as const, level: p.level, prompt: "Escreva exatamente o que você ouvir", audio: p.ex!, answer: p.ex! }));
  }, [round, kind, s.lang, s.level]);

  return (
    <>
      <div className="flex gap-2">
        <button className={`chip ${kind === "escolha" ? "chip-on" : ""}`} onClick={() => { setKind("escolha"); setRes(null); setRound(round + 1); }}>Ouça e escolha</button>
        {!cjk && <button className={`chip ${kind === "ditado" ? "chip-on" : ""}`} onClick={() => { setKind("ditado"); setRes(null); setRound(round + 1); }}>Ditado</button>}
        <Link href="/videos" className="chip">🎬 Cenas de conversação</Link>
      </div>
      <div className="mt-4">
        {res ? <Result r={res} label="listening" onAgain={() => { setRes(null); setRound(round + 1); }} /> : (
          <div className="card">
            <Quiz key={`${kind}-${round}`} questions={qs} lang={s.lang} onDone={(r) => { setRes(r); recordSkill("listening", r.pct, r.correct * 2); }} />
          </div>
        )}
      </div>
    </>
  );
}

function Speaking({ s }: { s: LearnerState }) {
  const [round, setRound] = useState(0);
  const items = useMemo(
    () => shuffle(pack(s.lang).phrases.filter((p) => p.ex && levelIndex(p.level) <= Math.max(1, levelIndex(s.level) + 1)), `spk-${round}`).slice(0, 5),
    [s.lang, s.level, round],
  );
  return (
    <>
      <div className="card">
        <h2 className="font-semibold">Shadowing</h2>
        <p className="mt-1 text-sm text-muted">1. Ouça. 2. Repita junto imitando o ritmo. 3. Grave e compare.</p>
        <div className="mt-4 space-y-3">
          {items.map((p) => <SpeakItem key={p.t} text={p.ex!} translation={p.exPt} lang={s.lang} />)}
        </div>
        <button className="btn-ghost mt-4" onClick={() => setRound(round + 1)}>Outras frases</button>
      </div>
      <Link href="/conversar?modo=voz" className="brand-grad mt-6 block rounded-2xl p-5 text-white">
        <p className="text-lg font-bold">🎙️ Conversa livre por voz com a IA</p>
        <p className="mt-1 text-sm opacity-90">Você fala, a IA responde em voz alta e mostra as correções. Conta minutos de fala.</p>
      </Link>
    </>
  );
}

function Pronunciation({ s }: { s: LearnerState }) {
  const items = pack(s.lang).pronunciation;
  return (
    <div className="space-y-4">
      {items.map((it) => (
        <section key={it.title} className="card">
          <h2 className="font-semibold">{it.title}</h2>
          <p className="mt-1 text-sm text-muted">{it.tip}</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {it.pairs.map(([a, b]) => (
              <li key={a + b} className="flex items-center gap-2 rounded-xl border border-line p-2">
                {[a, b].map((w) => (
                  <button key={w} className="flex-1 rounded-lg bg-bg px-3 py-2 text-left text-sm hover:bg-soft" onClick={() => speak(w.split(" (")[0], { rate: 0.75 })} lang={s.lang}>🔊 {w}</button>
                ))}
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <SpeakItem text={it.pairs.map(([a, b]) => `${a.split(" (")[0]} ${b.split(" (")[0]}`).slice(0, 2).join(", ")} translation="Diga os pares em sequência" lang={s.lang} />
          </div>
        </section>
      ))}
    </div>
  );
}

function ReadingPractice({ s }: { s: LearnerState }) {
  const list = pack(s.lang).readings;
  const [open, setOpen] = useState<Reading | null>(null);
  if (open) return <Reader r={open} s={s} onBack={() => setOpen(null)} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {list.map((r) => (
        <button key={r.id} onClick={() => setOpen(r)} className="tile text-left">
          <p className="text-xs text-muted">{CEFR_LABEL[r.level]} · {r.questions.length} perguntas</p>
          <p className="mt-1 font-semibold" lang={s.lang}>{r.title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-muted" lang={s.lang}>{r.text}</p>
        </button>
      ))}
      <Link href="/biblioteca" className="tile">
        <p className="font-semibold">📚 Mais leitura gratuita</p>
        <p className="mt-1 text-sm text-muted">Notícias fáceis, livros graduados e clássicos na Biblioteca.</p>
      </Link>
    </div>
  );
}

function Reader({ r, s, onBack }: { r: Reading; s: LearnerState; onBack: () => void }) {
  const [reading, setReading] = useState(false);
  const [showRom, setShowRom] = useState(false);
  const [res, setRes] = useState<QuizResult | null>(null);
  const qs: Question[] = r.questions.map((q, i) => ({ id: `${r.id}-${i}`, kind: "choice", skill: "reading", level: r.level, prompt: q.q, options: q.options, answer: q.answer }));
  return (
    <div className="space-y-4">
      <button className="text-sm text-muted" onClick={onBack}>← Textos</button>
      <article className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold" lang={s.lang}>{r.title}</h2>
          <div className="flex gap-2">
            {r.rom && <button className={`chip ${showRom ? "chip-on" : ""}`} onClick={() => setShowRom(!showRom)}>Romanização</button>}
            <button className="chip" onClick={async () => { if (reading) { stopSpeaking(); setReading(false); } else { setReading(true); await speak(r.text, { rate: 0.85 }); setReading(false); } }}>{reading ? "■ parar" : "🔊 ler em voz alta"}</button>
          </div>
        </div>
        <p lang={s.lang} className="mt-4 text-lg leading-relaxed">{r.text}</p>
        {showRom && r.rom && <p className="mt-2 text-sm text-muted">{r.rom}</p>}
        <div className="mt-4 rounded-xl bg-bg p-3">
          <p className="eyebrow">Glossário</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {r.glossary.map((g) => <li key={g.t} className="rounded-lg border border-line px-2 py-1"><b lang={s.lang}>{g.t}</b> · {g.pt}</li>)}
          </ul>
        </div>
      </article>
      <div className="card">
        {res ? (
          <div className="text-center"><p className="text-4xl font-black">{res.pct}%</p><p className="text-muted">de compreensão</p><button className="btn-ghost mt-4" onClick={onBack}>Outro texto</button></div>
        ) : (
          <Quiz questions={qs} lang={s.lang} showContext={false} title="Pergunta" onDone={(x) => { setRes(x); recordSkill("reading", x.pct, 15); }} />
        )}
      </div>
    </div>
  );
}

function Writing({ s }: { s: LearnerState }) {
  const prompts = pack(s.lang).writing.filter((w) => levelIndex(w.level) <= Math.max(1, levelIndex(s.level) + 1));
  const [i, setI] = useState(0);
  const p = prompts[i % prompts.length];
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {prompts.map((w, k) => (
          <button key={k} className={`chip ${k === i % prompts.length ? "chip-on" : ""}`} onClick={() => setI(k)}>{CEFR_LABEL[w.level]} · tema {k + 1}</button>
        ))}
      </div>
      <div className="card mt-4">
        <WritingBox key={i} lang={s.lang} level={s.level} prompt={p.prompt} minWords={CEFR.indexOf(s.level) < 2 ? 3 : 15} />
      </div>
      <Link href="/flashcards" className="tile mt-4 block">
        <p className="font-semibold">🔤 Montar frases e digitação</p>
        <p className="mt-1 text-sm text-muted">Treinos rápidos de escrita com as expressões do seu baralho.</p>
      </Link>
    </>
  );
}
