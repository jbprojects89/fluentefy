"use client";

import { useMemo, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { Flashcards } from "@/components/learn/Flashcards";
import { Quiz, type QuizResult } from "@/components/learn/Quiz";
import { SpeakItem } from "@/components/learn/SpeakItem";
import { LANG_BY_CODE, normalize, shuffle, type Question } from "@/lib/content";
import { addXp, recordSkill, type LearnerState } from "@/lib/learn/store";
import { dueCards, retention } from "@/lib/learn/srs";
import type { Card } from "@/lib/learn/srs";

const MODES = [
  { id: "srs", icon: "🧠", name: "Clássico (SRS)", desc: "Frente e verso com repetição espaçada. Errou, volta em 10 min." },
  { id: "reverse", icon: "🔁", name: "Reverso", desc: "Do português para o idioma: treina a produção." },
  { id: "type", icon: "⌨️", name: "Digitação", desc: "Escreva a expressão. Aceita sem acento." },
  { id: "listen", icon: "🎧", name: "Escuta", desc: "Ouça e escolha o que foi dito." },
  { id: "cloze", icon: "🧩", name: "Lacuna (cloze)", desc: "Complete a frase de exemplo." },
  { id: "order", icon: "🔤", name: "Montar frase", desc: "Coloque as palavras na ordem certa." },
  { id: "speak", icon: "🎤", name: "Fala", desc: "Diga em voz alta e veja a correspondência." },
  { id: "match", icon: "🃏", name: "Pares", desc: "Ligue cada expressão à tradução, contra o relógio." },
] as const;
type Mode = (typeof MODES)[number]["id"];

export default function Cards() {
  return <RequireStart>{(s) => <View s={s} />}</RequireStart>;
}

function View({ s }: { s: LearnerState }) {
  const [mode, setMode] = useState<Mode>("srs");
  const [round, setRound] = useState(0);
  const [now] = useState(() => Date.now());
  const ret = retention(s.reviewLog);
  const due = dueCards(s.cards, s.reviewLog, now).length;
  const lang = LANG_BY_CODE[s.lang];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name} · {s.cards.length} cartões</p>
      <h1 className="h1 mt-2">Flashcards em 8 métodos</h1>
      <p className="mt-2 text-sm text-muted">
        {due} para revisar hoje · retenção {ret.rate === null ? "calibrando" : `${Math.round(ret.rate * 100)}%`} (meta ≥ 85%)
      </p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => { setMode(m.id); setRound((r) => r + 1); }} className={`tile min-w-44 text-left lg:min-w-0 ${mode === m.id ? "border-accent bg-soft" : ""}`} aria-pressed={mode === m.id}>
            <p className="font-semibold">{m.icon} {m.name}</p>
            <p className="mt-1 hidden text-xs text-muted sm:block">{m.desc}</p>
          </button>
        ))}
      </div>
      <div className="mx-auto mt-6 max-w-2xl">
        {mode === "srs" && <Flashcards s={s} />}
        {mode === "reverse" && <Flashcards s={s} reverse />}
        {(mode === "type" || mode === "listen" || mode === "cloze" || mode === "order") && <Drill key={`${mode}-${round}`} s={s} mode={mode} onAgain={() => setRound((r) => r + 1)} />}
        {mode === "speak" && <SpeakDrill key={round} s={s} />}
        {mode === "match" && <Match key={round} s={s} onAgain={() => setRound((r) => r + 1)} />}
      </div>
    </main>
  );
}

/** Practice pool: due cards first, then the rest of the deck. */
function pool(s: LearnerState, seed: string, n: number): Card[] {
  const due = dueCards(s.cards, s.reviewLog);
  const rest = shuffle(s.cards.filter((c) => !due.includes(c)), seed);
  return [...due, ...rest].slice(0, n);
}

function buildQuestions(s: LearnerState, mode: "type" | "listen" | "cloze" | "order", seed: string): Question[] {
  const cards = pool(s, seed, 30);
  const all = s.cards;
  const cjk = s.lang === "ja" || s.lang === "ko" || s.lang === "zh";
  const base = { level: s.level, skill: "vocab" as const };
  const out: Question[] = [];
  for (const c of cards) {
    if (mode === "type") {
      if (cjk) continue;
      out.push({ ...base, id: c.id, kind: "type", skill: "writing", prompt: `Escreva: “${c.back}”`, answer: c.front.replace(/…/g, "").trim(), audio: c.front });
    } else if (mode === "listen") {
      const text = c.example ?? c.front;
      const opts = shuffle([text, ...shuffle(all.filter((x) => x.id !== c.id).map((x) => x.example ?? x.front), seed + c.id).slice(0, 3)], seed + c.id + "o");
      out.push({ ...base, id: c.id, kind: "choice", skill: "listening", prompt: "Ouça e escolha", audio: text, options: opts, answer: opts.indexOf(text) });
    } else if (mode === "cloze" && c.example) {
      const chunk = c.front.replace(/…/g, "").trim();
      let gap = "";
      let answer = "";
      if (c.example.includes(chunk)) { gap = c.example.replace(chunk, "_____"); answer = chunk; }
      else if (!cjk) {
        const w = chunk.split(/\s+/).map((x) => x.replace(/[.,!?¿¡]/g, "")).filter((x) => x.length > 2 && c.example!.includes(x)).sort((a, b) => b.length - a.length)[0];
        if (w) { gap = c.example.replace(w, "_____"); answer = w; }
      }
      if (!gap) continue;
      const others = all.filter((x) => x.id !== c.id).map((x) => (answer === chunk ? x.front.replace(/…/g, "").trim() : x.front.split(/\s+/)[0].replace(/[.,!?¿¡]/g, "")));
      const opts = shuffle([answer, ...shuffle(Array.from(new Set(others)).filter((o) => normalize(o) !== normalize(answer)), seed + c.id).slice(0, 3)], seed + c.id + "o");
      out.push({ ...base, id: c.id, kind: "choice", skill: "grammar", prompt: gap, targetPrompt: true, context: c.back, options: opts, answer: opts.indexOf(answer) });
    } else if (mode === "order" && c.example && !cjk) {
      const words = c.example.split(/\s+/);
      if (words.length < 3 || words.length > 10) continue;
      out.push({ ...base, id: c.id, kind: "order", skill: "writing", prompt: c.back, words: shuffle(words, seed + c.id), answer: c.example });
    }
  }
  return out.slice(0, 10);
}

function Drill({ s, mode, onAgain }: { s: LearnerState; mode: "type" | "listen" | "cloze" | "order"; onAgain: () => void }) {
  const [seed] = useState(() => String(Date.now()));
  // Frozen for the round: answers and sync change the profile while the drill runs.
  const [qs] = useState(() => buildQuestions(s, mode, seed));
  const [done, setDone] = useState<QuizResult | null>(null);
  if (!qs.length) {
    return <div className="card text-center text-sm text-muted">{s.lang === "ja" || s.lang === "ko" || s.lang === "zh" ? "Este modo usa espaços entre palavras; em idiomas asiáticos, use Escuta, Lacuna, Fala ou Pares." : "Faça uma lição para ganhar cartões com frases de exemplo."}</div>;
  }
  if (done) {
    return (
      <div className="card text-center">
        <p className="text-5xl font-black">{done.pct}%</p>
        <p className="mt-1 text-muted">{done.correct} de {done.total} certas · +{done.correct * 2} XP</p>
        <button className="btn-primary mt-5" onClick={onAgain}>Mais uma rodada</button>
      </div>
    );
  }
  return (
    <div className="card">
      <Quiz questions={qs} lang={s.lang} onDone={(r) => {
        setDone(r);
        addXp(r.correct * 2);
        if (mode === "listen") recordSkill("listening", r.pct, 0);
        if (mode === "type" || mode === "order") recordSkill("writing", r.pct, 0);
      }} />
    </div>
  );
}

function SpeakDrill({ s }: { s: LearnerState }) {
  const [seed] = useState(() => String(Date.now()));
  const cards = useMemo(() => pool(s, seed, 5), [s, seed]);
  return (
    <div className="card space-y-3">
      <h2 className="font-semibold">Diga cada expressão em voz alta</h2>
      {cards.map((c) => <SpeakItem key={c.id} text={c.example ?? c.front} translation={c.back} rom={c.ipa} lang={s.lang} />)}
    </div>
  );
}

function Match({ s, onAgain }: { s: LearnerState; onAgain: () => void }) {
  const [seed] = useState(() => String(Date.now()));
  const cards = useMemo(() => pool(s, seed, 6), [s, seed]);
  const left = useMemo(() => shuffle(cards.map((c) => c.id), seed + "l"), [cards, seed]);
  const right = useMemo(() => shuffle(cards.map((c) => c.id), seed + "r"), [cards, seed]);
  const [sel, setSel] = useState<string | null>(null);
  const [ok, setOk] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [start] = useState(() => Date.now());
  const [end, setEnd] = useState<number | null>(null);
  const byId = (id: string) => cards.find((c) => c.id === id)!;

  function pickRight(id: string, at: number) {
    if (!sel) return;
    if (sel === id) {
      const next = [...ok, id];
      setOk(next);
      setSel(null);
      if (next.length === cards.length) {
        setEnd(at);
        addXp(10);
      }
    } else {
      setMiss((m) => m + 1);
      setWrong(id);
      setTimeout(() => setWrong(null), 500);
    }
  }

  if (end) {
    return (
      <div className="card text-center">
        <p className="text-5xl font-black">{Math.round((end - start) / 1000)}s</p>
        <p className="mt-1 text-muted">{cards.length} pares · {miss} erros · +10 XP</p>
        <button className="btn-primary mt-5" onClick={onAgain}>Jogar de novo</button>
      </div>
    );
  }
  return (
    <div className="card">
      <p className="text-sm text-muted">Toque numa expressão e depois na tradução.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {left.map((id) => (
            <button key={id} lang={s.lang} disabled={ok.includes(id)} onClick={() => setSel(id)} className={`option py-3 text-sm ${sel === id ? "border-accent bg-soft" : ""} ${ok.includes(id) ? "border-good opacity-40" : ""}`}>{byId(id).front}</button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((id) => (
            <button key={id} disabled={ok.includes(id)} onClick={(e) => pickRight(id, performance.timeOrigin + e.timeStamp)} className={`option py-3 text-sm ${ok.includes(id) ? "border-good opacity-40" : ""} ${wrong === id ? "border-bad bg-bad/10" : ""}`}>{byId(id).back}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
