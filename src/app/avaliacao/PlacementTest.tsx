"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BANKS, LANG_LABEL, SELF_LEVELS, TTS_LANG, writingTask } from "@/lib/placement";
import {
  MAX_ITEMS,
  combineWithWriting,
  estimate,
  nextItem,
  shouldStop,
  skillBreakdown,
  thetaToLevel,
} from "@/lib/placement/engine";
import { saveResult } from "@/lib/placement/storage";
import { useRouter } from "next/navigation";
import { setLanguage, startAtLevel } from "@/lib/learn/store";
import type { Cefr } from "@/lib/curriculum";
import {
  LEVELS,
  SKILL_LABEL,
  type Item,
  type Lang,
  type Level,
  type PlacementResult,
  type Response,
  type Skill,
  type WritingFeedback,
} from "@/lib/placement/types";

type Phase = "setup" | "test" | "production" | "grading" | "result";

const LEVEL_DESC: Record<Level, string> = {
  A1: "Iniciante: entende e usa expressões do dia a dia e frases bem simples.",
  A2: "Básico: lida com situações rotineiras, compras, trabalho, família.",
  B1: "Intermediário: se vira em viagens, conta experiências e dá opiniões simples.",
  B2: "Intermediário superior: conversa com nativos com fluidez e entende textos complexos.",
  C1: "Avançado: usa o idioma com flexibilidade no trabalho e nos estudos.",
  C2: "Proficiente: entende praticamente tudo e se expressa com precisão de nativo.",
};

const elapsedSince = (t: number) => Date.now() - t;

function shuffle(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function speak(text: string, lang: Lang, level: Level) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = TTS_LANG[lang];
  u.rate = level === "A1" || level === "A2" ? 0.85 : 0.95;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(TTS_LANG[lang].slice(0, 2)));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

export default function PlacementTest() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [lang, setLang] = useState<Lang>("en");
  const [start, setStart] = useState(1.3);
  const [responses, setResponses] = useState<Response[]>([]);
  const [item, setItem] = useState<Item | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [plays, setPlays] = useState(0);
  const shownAt = useRef(0);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [savedTo, setSavedTo] = useState<"cloud" | "local" | null>(null);

  const bank = BANKS[lang];
  const est = useMemo(() => estimate(responses, start), [responses, start]);

  const showItem = useCallback(
    (it: Item | null) => {
      setItem(it);
      setPlays(0);
      if (it) setOrder(shuffle(it.options.length));
      shownAt.current = Date.now();
    },
    [],
  );

  function begin() {
    setResponses([]);
    setResult(null);
    setSavedTo(null);
    showItem(nextItem(bank, [], start));
    setPhase("test");
  }

  function answer(original: number | null) {
    if (!item) return;
    const r: Response = {
      itemId: item.id,
      skill: item.skill,
      level: item.level,
      chosen: original ?? -1,
      correct: original === item.answer,
      ms: elapsedSince(shownAt.current),
    };
    const all = [...responses, r];
    setResponses(all);
    const e = estimate(all, start);
    const nxt = shouldStop(all, e.se) ? null : nextItem(bank, all, e.theta);
    if (!nxt) {
      setPhase("production");
      setItem(null);
    } else {
      showItem(nxt);
    }
  }

  async function finish(writing?: WritingFeedback) {
    const e = estimate(responses, start);
    const theta = combineWithWriting(e.theta, writing?.level);
    const bySkill: PlacementResult["bySkill"] = skillBreakdown(responses, start);
    if (writing) {
      const idx = LEVELS.indexOf(writing.level);
      bySkill.writing = { level: writing.level, theta: idx + 0.5, correct: 0, total: 0 };
    }
    const res: PlacementResult = {
      lang,
      level: thetaToLevel(theta),
      theta,
      se: e.se,
      bySkill,
      writing,
      answered: responses.length,
      finishedAt: new Date().toISOString(),
    };
    setResult(res);
    setPhase("result");
    setSavedTo(await saveResult(res, responses));
  }

  // Auto-play listening items once when they appear.
  useEffect(() => {
    if (phase === "test" && item?.audio) {
      const t = setTimeout(() => {
        speak(item.audio!, lang, item.level);
        setPlays(1);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [item, phase, lang]);

  if (phase === "setup") {
    return (
      <Card>
        <h1 className="text-2xl font-bold">Avaliação de nível</h1>
        <p className="mt-2 text-muted">
          Cerca de 15 minutos. As perguntas se adaptam às suas respostas: ficam mais difíceis quando você acerta
          e mais fáceis quando erra. No final você escreve ou fala um pequeno texto, corrigido por um professor de IA.
        </p>

        <h2 className="mt-6 font-semibold">Qual idioma?</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {(["en", "es"] as Lang[]).map((l) => (
            <Choice key={l} active={lang === l} onClick={() => setLang(l)}>
              <span className="text-2xl">{l === "en" ? "🇺🇸" : "🇪🇸"}</span>
              <span className="font-medium">{LANG_LABEL[l]}</span>
            </Choice>
          ))}
        </div>

        <h2 className="mt-6 font-semibold">Como você se avalia hoje?</h2>
        <div className="mt-2 grid gap-2">
          {SELF_LEVELS.map((s) => (
            <Choice key={s.id} active={start === s.start} onClick={() => setStart(s.start)}>
              <span className="font-medium">{s.label}</span>
              <span className="text-sm text-muted">{s.hint}</span>
            </Choice>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Isso só define o ponto de partida. O teste corrige se você errar o palpite.</p>

        <button onClick={begin} className="btn-primary mt-6 w-full">Começar</button>
      </Card>
    );
  }

  if (phase === "test" && item) {
    const progress = Math.min(100, Math.round((responses.length / MAX_ITEMS) * 100));
    return (
      <Card>
        <div className="flex items-center justify-between text-sm text-muted">
          <span>{SKILL_LABEL[item.skill]}</span>
          <span>Pergunta {responses.length + 1}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-line">
          <div className="h-2 rounded-full bg-accent/100 transition-all" style={{ width: `${progress}%` }} />
        </div>

        {item.passage && (
          <p lang={lang} className="mt-5 rounded-xl bg-bg p-4 leading-relaxed text-muted">{item.passage}</p>
        )}
        {item.audio && (
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-accent/10 p-4">
            <button
              onClick={() => {
                speak(item.audio!, lang, item.level);
                setPlays((p) => p + 1);
              }}
              disabled={plays >= 2}
              className="rounded-full bg-accent px-4 py-2 text-accent-ink disabled:opacity-40"
            >
              {plays === 0 ? "▶ Ouvir" : "↻ Ouvir de novo"}
            </button>
            <span className="text-sm text-accent">
              {plays >= 2 ? "Você já ouviu 2 vezes." : "Você pode ouvir até 2 vezes."}
            </span>
          </div>
        )}

        <p lang={lang} className="mt-5 text-lg font-medium">{item.prompt}</p>
        <div className="mt-4 grid gap-2">
          {order.map((i) => (
            <button key={i} lang={lang} onClick={() => answer(i)} className="option">
              {item.options[i]}
            </button>
          ))}
        </div>
        <button onClick={() => answer(null)} className="mt-4 w-full text-sm text-muted underline">
          Não sei (melhor que chutar)
        </button>
      </Card>
    );
  }

  if (phase === "production" || phase === "grading") {
    return (
      <Production
        lang={lang}
        level={thetaToLevel(est.theta)}
        grading={phase === "grading"}
        onGrading={() => setPhase("grading")}
        onDone={finish}
        onFail={() => setPhase("production")}
      />
    );
  }

  if (phase === "result" && result) {
    return <Result result={result} responses={responses} bank={bank} savedTo={savedTo} onRetry={() => setPhase("setup")} />;
  }

  return null;
}

/* ───────────────────────── Writing / speaking ───────────────────────── */

type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
};

function Production(props: {
  lang: Lang;
  level: Level;
  grading: boolean;
  onGrading: () => void;
  onDone: (w?: WritingFeedback) => void;
  onFail: () => void;
}) {
  const { lang, level, grading } = props;
  const task = writingTask(lang, level);
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"written" | "spoken">("written");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<SpeechRec | null>(null);
  // Only rendered after user interaction (never on the server), so window is available.
  const [canSpeak] = useState(() => {
    if (typeof window === "undefined") return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });

  function toggleMic() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    const w = window as unknown as Record<string, new () => SpeechRec>;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = TTS_LANG[lang];
    r.continuous = true;
    r.interimResults = false;
    const base = text ? text + " " : "";
    r.onresult = (e) => {
      const parts: string[] = [];
      for (let i = 0; i < e.results.length; i++) parts.push(e.results[i][0].transcript);
      setText(base + parts.join(" "));
    };
    r.onend = () => setListening(false);
    rec.current = r;
    setMode("spoken");
    setListening(true);
    r.start();
  }

  async function submit() {
    setError(null);
    props.onGrading();
    try {
      const res = await fetch("/api/assess-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, task, text, mode, estimatedLevel: level }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro");
      props.onDone(data as WritingFeedback);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
      props.onFail();
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <Card>
      <p className="text-sm text-muted">Última etapa · Produção</p>
      <h1 className="mt-1 text-xl font-bold">Agora é a sua vez de {canSpeak ? "escrever ou falar" : "escrever"}</h1>
      <p lang={lang} className="mt-4 rounded-xl bg-bg p-4 text-muted">{task}</p>
      <textarea
        lang={lang}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        disabled={grading}
        placeholder={lang === "en" ? "Write here…" : "Escribe aquí…"}
        className="mt-4 w-full rounded-xl border border-line p-3 focus:border-accent focus:outline-none"
      />
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>{words} palavras</span>
        {mode === "spoken" && <span>Transcrição da sua fala</span>}
      </div>
      {canSpeak && (
        <button onClick={toggleMic} disabled={grading} className="mt-3 w-full rounded-xl border border-accent py-3 text-accent">
          {listening ? "■ Parar gravação" : "🎤 Responder falando"}
        </button>
      )}
      {error && (
        <p className="mt-3 rounded-lg bg-bg p-3 text-sm text-bad">
          {error} Você pode tentar de novo ou ver o resultado sem esta etapa.
        </p>
      )}
      <button onClick={submit} disabled={grading || words < 5} className="btn-primary mt-4 w-full">
        {grading ? "O professor está corrigindo…" : "Enviar para correção"}
      </button>
      <button onClick={() => props.onDone()} disabled={grading} className="mt-3 w-full text-sm text-muted underline">
        Pular esta etapa
      </button>
    </Card>
  );
}

/* ───────────────────────── Result ───────────────────────── */

function Result(props: {
  result: PlacementResult;
  responses: Response[];
  bank: Item[];
  savedTo: "cloud" | "local" | null;
  onRetry: () => void;
}) {
  const { result, responses, bank } = props;
  const router = useRouter();
  const byId = new Map(bank.map((i) => [i.id, i]));
  const mistakes = responses.filter((r) => !r.correct).map((r) => byId.get(r.itemId)!).filter(Boolean);
  const skills = Object.entries(result.bySkill) as [Skill | "writing", NonNullable<PlacementResult["bySkill"][Skill]>][];
  const weakest = skills
    .filter(([k]) => k !== "writing")
    .sort((a, b) => a[1].theta - b[1].theta)[0];

  return (
    <div className="grid gap-4">
      <Card>
        <p className="text-sm text-muted">Seu nível em {LANG_LABEL[result.lang]}</p>
        <div className="mt-2 flex items-end gap-3">
          <span className="text-6xl font-black text-accent">{result.level}</span>
          <span className="pb-2 text-sm text-muted">escala europeia CEFR</span>
        </div>
        <p className="mt-3 text-muted">{LEVEL_DESC[result.level]}</p>
        <LevelScale theta={result.theta} />
        <p className="mt-3 text-xs text-muted">
          {result.answered} perguntas. {props.savedTo === "cloud" ? "Resultado salvo na sua conta." : props.savedTo === "local" ? "Resultado salvo neste aparelho." : "Salvando…"}
        </p>
      </Card>

      <Card>
        <h2 className="font-semibold">Por habilidade</h2>
        <div className="mt-3 grid gap-3">
          {skills.map(([k, s]) => (
            <div key={k}>
              <div className="flex justify-between text-sm">
                <span>{k === "writing" ? (result.writing ? "Produção (escrita/fala)" : "") : SKILL_LABEL[k]}</span>
                <span className="font-semibold">
                  {s.level}
                  {k !== "writing" && <span className="ml-2 font-normal text-muted">{s.correct}/{s.total}</span>}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-line">
                <div className="h-2 rounded-full bg-good" style={{ width: `${Math.max(6, (s.theta / 6) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
        {weakest && (
          <p className="mt-4 rounded-lg bg-accent/10 p-3 text-sm text-accent">
            Ponto para focar primeiro: <b>{SKILL_LABEL[weakest[0] as Skill]}</b>. Vamos montar seu plano começando por aí.
          </p>
        )}
      </Card>

      {result.writing && (
        <Card>
          <h2 className="font-semibold">Correção do professor</h2>
          <p className="mt-2 text-muted">{result.writing.summary}</p>
          {result.writing.corrections.length > 0 && (
            <ul className="mt-4 grid gap-3">
              {result.writing.corrections.map((c, i) => (
                <li key={i} className="rounded-xl border border-line p-3">
                  <p className="text-sm"><s className="text-bad">{c.original}</s></p>
                  <p className="text-sm font-medium text-good">{c.corrected}</p>
                  <p className="mt-1 text-sm text-muted">{c.explanation}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <List title="Pontos fortes" items={result.writing.strengths} />
            <List title="Para melhorar" items={result.writing.improve} />
          </div>
        </Card>
      )}

      {mistakes.length > 0 && (
        <Card>
          <h2 className="font-semibold">Revise seus erros</h2>
          <p className="mt-1 text-sm text-muted">Entender o porquê do erro é o que faz você não repetir.</p>
          <ul className="mt-3 grid gap-3">
            {mistakes.map((m) => (
              <li key={m.id} className="rounded-xl border border-line p-3 text-sm">
                <p className="text-muted">{SKILL_LABEL[m.skill]} · {m.level}</p>
                <p lang={m.lang} className="mt-1 font-medium">{m.prompt}</p>
                <p lang={m.lang} className="mt-1 text-good">✓ {m.options[m.answer]}</p>
                <p className="mt-1 text-muted">{m.why}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {(result.lang === "en" || result.lang === "es") && (
        <button
          onClick={() => {
            setLanguage(result.lang as "en" | "es");
            startAtLevel(result.theta < 0.5 ? "PRE_A1" : (result.level as Cefr));
            router.push("/inicio");
          }}
          className="btn-primary"
        >
          Começar minha trilha no {result.theta < 0.5 ? "Pré-A1" : result.level}
        </button>
      )}
      <button onClick={props.onRetry} className="btn-ghost py-3">
        Fazer de novo ou testar outro idioma
      </button>
    </div>
  );
}

function LevelScale({ theta }: { theta: number }) {
  return (
    <div className="mt-5">
      <div className="relative grid grid-cols-6 gap-1">
        {LEVELS.map((l, i) => (
          <div key={l} className={`h-2 rounded-full ${i <= Math.floor(theta) ? "bg-accent/100" : "bg-line"}`} />
        ))}
      </div>
      <div className="mt-1 grid grid-cols-6 text-center text-xs text-muted">
        {LEVELS.map((l) => <span key={l}>{l}</span>)}
      </div>
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-1 list-disc pl-5 text-sm text-muted">
        {items.map((s, i) => <li key={i}>{s}</li>)}
      </ul>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-2xl bg-surface p-5 border border-line sm:p-7">{children}</section>;
}

function Choice(props: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={props.onClick}
      className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition ${
        props.active ? "border-accent bg-accent/10 ring-2 ring-accent/30" : "border-line bg-surface"
      }`}
    >
      {props.children}
    </button>
  );
}
