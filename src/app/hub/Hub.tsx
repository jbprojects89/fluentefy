"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Parallax } from "@/components/Parallax";
import { CEFR, CEFR_LABEL, type Cefr } from "@/lib/curriculum";
import { addCards, recordInteraction, useLearner } from "@/lib/learn/store";
import { speak, stopSpeaking } from "@/lib/learn/speech";
import { youtubeId } from "@/lib/ingest/youtube-id";
import type { IngestionResult } from "@/lib/ai/contracts";

type Source = "YOUTUBE" | "NOTEBOOKLM" | "WEB";
type Lesson = IngestionResult & { title: string; source_excerpt: string; url?: string; source_type: Source; created: number };

const TABS: { id: Source; label: string; hint: string }[] = [
  { id: "YOUTUBE", label: "YouTube", hint: "Cole o link de um vídeo curto com legendas em inglês. Se o vídeo não tiver legenda pública, cole a transcrição." },
  { id: "NOTEBOOKLM", label: "NotebookLM", hint: "Cole suas notas, o resumo do NotebookLM ou o texto de um PDF. Tudo fica ancorado no que você colar." },
  { id: "WEB", label: "Web", hint: "Cole o link de um artigo atual ou o próprio texto." },
];

const HISTORY_KEY = "fluente.hub.v1";

export default function Hub() {
  const s = useLearner();
  const params = useSearchParams();
  const [tab, setTab] = useState<Source>((params.get("source") as Source) || "YOUTUBE");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [target, setTarget] = useState<Cefr | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [history, setHistory] = useState<Lesson[]>([]);

  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as Lesson[];
      setHistory(h); // eslint-disable-line react-hooks/set-state-in-effect -- reading localStorage after mount
    } catch {}
  }, []);

  const level = target ?? s?.level ?? "A1";

  async function generate() {
    setBusy(true);
    setError(null);
    setLesson(null);
    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_type: tab,
          target_cefr: level,
          url: url.trim() || undefined,
          text: text.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro");
      const l: Lesson = { ...data, url: url.trim() || undefined, source_type: tab, created: Date.now() };
      setLesson(l);
      const h = [l, ...history].slice(0, 8);
      setHistory(h);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const ytId = lesson?.url ? youtubeId(lesson.url) : tab === "YOUTUBE" && url ? youtubeId(url) : null;

  return (
    <main className="relative mx-auto w-full max-w-5xl px-4 py-8">
      <Parallax speed={0.2} className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72">
        <div className="absolute left-10 top-4 h-48 w-48 rounded-full bg-good/10 blur-3xl" />
      </Parallax>
      <p className="eyebrow">Hub de conhecimento</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">Transforme qualquer conteúdo em aula</h1>
      <p className="mt-2 max-w-2xl text-muted">Glossário, exercícios, flashcards e um debate em áudio entre dois hosts, calibrados ao seu nível e ancorados só no que está na fonte.</p>

      <div className="card mt-8">
        <div role="tablist" className="flex gap-1 rounded-xl bg-bg p-1">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm ${tab === t.id ? "bg-surface font-semibold shadow-sm" : "text-muted"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">{TABS.find((t) => t.id === tab)!.hint}</p>
        {tab !== "NOTEBOOKLM" && (
          <input value={url} onChange={(e) => setUrl(e.target.value)} className="input mt-4" inputMode="url"
            placeholder={tab === "YOUTUBE" ? "https://www.youtube.com/watch?v=…" : "https://…"} aria-label="Link da fonte" />
        )}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={tab === "NOTEBOOKLM" ? 8 : 4} className="input mt-3"
          placeholder={tab === "NOTEBOOKLM" ? "Cole aqui notas, resumo ou texto do PDF…" : "Opcional: cole a transcrição ou o texto"} aria-label="Texto da fonte" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm text-muted" htmlFor="lvl">Nível alvo</label>
          <select id="lvl" value={level} onChange={(e) => setTarget(e.target.value as Cefr)} className="input w-auto py-2">
            {CEFR.map((c) => <option key={c} value={c}>{CEFR_LABEL[c]}</option>)}
          </select>
          <button onClick={generate} disabled={busy || (!url.trim() && text.trim().length < 200)} className="btn-primary ml-auto">
            {busy ? "Gerando aula…" : "Gerar aula"}
          </button>
        </div>
        {error && <p className="mt-3 rounded-lg border border-bad/40 p-3 text-sm text-bad">{error}</p>}
      </div>

      {busy && (
        <div className="mt-6 space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-line" />)}
        </div>
      )}

      {!busy && !lesson && (
        <section className="mt-8">
          <h2 className="font-semibold">Aulas recentes</h2>
          {history.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">
              Nenhuma aula ainda. Comece com um vídeo curto de tema familiar (rotina, comida, viagem).
            </p>
          ) : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {history.map((h) => (
                <li key={h.created}>
                  <button className="option" onClick={() => setLesson(h)}>
                    <span className="text-xs text-muted">{h.source_type} · {CEFR_LABEL[h.flashcards[0]?.cefr_tag ?? "A1"]}</span>
                    <span className="block font-semibold">{h.lesson_payload.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {lesson && <LessonView lesson={lesson} ytId={ytId} />}
    </main>
  );
}

function LessonView({ lesson, ytId }: { lesson: Lesson; ytId: string | null }) {
  const la = lesson.lexical_assessment;
  const [added, setAdded] = useState<number | null>(null);
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        {ytId && (
          <div className="aspect-video overflow-hidden rounded-2xl border border-line">
            <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${ytId}`} title={lesson.title} allow="encrypted-media; picture-in-picture" allowFullScreen />
          </div>
        )}
        <section className="card">
          <p className="eyebrow">{lesson.lesson_payload.lesson_code} · {lesson.lesson_payload.estimated_minutes} min</p>
          <h2 className="mt-1 text-xl font-bold">{lesson.lesson_payload.title}</h2>
          <p className="mt-1 text-sm text-muted">{lesson.lesson_payload.objective}</p>
          <p lang="en" className="mt-4 leading-relaxed">{lesson.grounded_summary}</p>
        </section>
        <Exercises lesson={lesson} />
      </div>
      <div className="space-y-6">
        <section className="card">
          <h2 className="font-semibold">Antes de começar</h2>
          <p className="mt-2 text-sm">Fonte estimada em <b>{CEFR_LABEL[la.estimated_source_cefr]}</b> · {Math.round(la.vocab_density_above_target_pct)}% das palavras acima do seu nível</p>
          <p className="mt-2 text-sm text-muted">{la.pre_study_note_pt}</p>
          {lesson.lesson_payload.target_grammar.length > 0 && <p className="mt-3 text-xs text-muted">Gramática: {lesson.lesson_payload.target_grammar.join(" · ")}</p>}
        </section>
        <section className="card">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Glossário e flashcards</h2>
            <button className="text-sm text-accent" disabled={added !== null}
              onClick={() => setAdded(addCards(lesson.flashcards.map((f) => ({ front_text: f.front_text, back_text: f.back_text, example_sentence: f.example_sentence, ipa_phonetic: f.ipa_phonetic })), "INGEST"))}>
              {added === null ? "+ Adicionar ao baralho" : `${added} adicionados ✓`}
            </button>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {lesson.flashcards.map((f) => (
              <li key={f.front_text} className="py-2.5 text-sm">
                <button className="font-semibold" lang="en" onClick={() => speak(f.example_sentence || f.front_text, { rate: 0.9 })}>{f.front_text}</button>
                <span className="ml-2 text-muted">{f.ipa_phonetic}</span>
                <p>{f.back_text}</p>
                <p lang="en" className="text-muted">“{f.example_sentence}”</p>
              </li>
            ))}
          </ul>
        </section>
        <AudioOverview script={lesson.audio_overview_script} />
      </div>
    </div>
  );
}

function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9' ]/g, "").replace(/\s+/g, " ").trim();
}

function Exercises({ lesson }: { lesson: Lesson }) {
  const ex = lesson.lesson_payload.exercises;
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const gradable = ex.map((e, i) => ({ e, i })).filter(({ e }) => e.type !== "open_question" && e.type !== "shadowing");
  const correct = gradable.filter(({ e, i }) => norm(answers[i] ?? "") === norm(e.answer)).length;

  function check() {
    setChecked(true);
    if (gradable.length) recordInteraction({ listening: Math.round((correct / gradable.length) * 100), origin: "INGEST" });
  }

  return (
    <section className="card">
      <h2 className="font-semibold">Exercícios</h2>
      <ol className="mt-4 space-y-5">
        {ex.map((e, i) => {
          const ok = norm(answers[i] ?? "") === norm(e.answer);
          return (
            <li key={i}>
              <p lang="en" className="text-sm font-medium">{i + 1}. {e.prompt}</p>
              {e.type === "multiple_choice" || e.type === "true_false" ? (
                <div className="mt-2 grid gap-1.5">
                  {(e.options.length ? e.options : ["True", "False"]).map((o) => (
                    <button key={o} lang="en" disabled={checked} onClick={() => setAnswers({ ...answers, [i]: o })}
                      className={`option py-2.5 text-sm ${answers[i] === o ? "border-accent" : ""} ${checked && norm(o) === norm(e.answer) ? "border-good" : ""}`}>
                      {o}
                    </button>
                  ))}
                </div>
              ) : e.type === "shadowing" ? (
                <button className="btn-ghost mt-2" onClick={() => speak(e.answer || e.prompt, { rate: 0.85 })}>▶ Ouvir e repetir</button>
              ) : (
                <input lang="en" disabled={checked} value={answers[i] ?? ""} onChange={(ev) => setAnswers({ ...answers, [i]: ev.target.value })} className="input mt-2" aria-label={`Resposta ${i + 1}`} />
              )}
              {checked && e.type !== "shadowing" && (
                <div className="mt-2 text-sm">
                  {e.type !== "open_question" && <p className={ok ? "text-good" : "text-bad"}>{ok ? "✓ Correto" : `✗ Resposta: ${e.answer}`}</p>}
                  {e.type === "open_question" && <p className="text-muted">Resposta modelo: <span lang="en">{e.answer}</span></p>}
                  <p className="text-muted">{e.explanation_pt}</p>
                  <p lang="en" className="mt-1 border-l-2 border-line pl-2 text-xs text-muted">Fonte: “{e.source_quote}”</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!checked ? (
        <button onClick={check} className="btn-primary mt-6 w-full">Corrigir</button>
      ) : (
        <p className="mt-6 text-center font-semibold">{correct}/{gradable.length} corretas</p>
      )}
    </section>
  );
}

const PACE: Record<string, number> = { slow: 0.75, moderate: 0.9, natural: 1, fast: 1.12 };

function AudioOverview({ script }: { script: IngestionResult["audio_overview_script"] }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const cancelled = useRef(false);
  async function play() {
    if (playing !== null) {
      cancelled.current = true;
      stopSpeaking();
      setPlaying(null);
      return;
    }
    cancelled.current = false;
    for (let i = 0; i < script.dialogue_turns.length; i++) {
      if (cancelled.current) break;
      setPlaying(i);
      const t = script.dialogue_turns[i];
      await speak(t.text, { rate: PACE[script.target_pace] ?? 0.95, voiceIndex: t.speaker === "A" ? 0 : 1 });
    }
    setPlaying(null);
  }
  return (
    <section className="card">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Debate em áudio</h2>
        <span className="text-xs text-muted">ritmo {script.target_pace}</span>
      </div>
      <button onClick={play} className="btn-primary mt-3 w-full">{playing !== null ? "■ Parar" : `▶ Ouvir ${script.host_a_name} e ${script.host_b_name}`}</button>
      <ol className="mt-4 space-y-2 text-sm">
        {script.dialogue_turns.map((t, i) => (
          <li key={i} lang="en" className={`rounded-lg p-2 ${playing === i ? "bg-bg" : ""}`}>
            <b>{t.speaker === "A" ? script.host_a_name : script.host_b_name}:</b> {t.text}
          </li>
        ))}
      </ol>
    </section>
  );
}
