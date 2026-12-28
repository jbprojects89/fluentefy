"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RequireStart } from "@/components/learn/Onboarding";
import { TutorBubble, tutorSay } from "@/components/tutor/Tutor";
import { CEFR_LABEL } from "@/lib/curriculum";
import { LANG_BY_CODE, levelIndex, pack, shuffle } from "@/lib/content";
import { canRecognize, listenOnce, phraseMatch, stopSpeaking, wordDiff } from "@/lib/learn/speech";
import { recordInteraction, recordCorrections, recordSkill, useTutor, type LearnerState } from "@/lib/learn/store";
import {
  blobToBase64, canRecordAudio, deleteRecording, patchRecording, saveRecording, scoreOf, startAudio, useRecordings,
  type PronFeedback, type RecKind, type Recording,
} from "@/lib/learn/recordings";
import { FREE_TOPICS } from "./topics";

export default function RecordingsPage() {
  return <RequireStart>{(s) => <Studio s={s} />}</RequireStart>;
}

interface Target {
  kind: RecKind;
  text: string;
  pt?: string;
  tip?: string;
  topic?: string;
}

type Source = "frases" | "sons" | "livre" | "minha";

function Studio({ s }: { s: LearnerState }) {
  const lang = LANG_BY_CODE[s.lang];
  const recs = useRecordings();
  const mine = useMemo(() => (recs ?? []).filter((r) => r.lang === s.lang), [recs, s.lang]);
  const [source, setSource] = useState<Source>("frases");
  const [target, setTarget] = useState<Target | null>(null);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
      <p className="eyebrow">{lang.flag} {lang.name} · {CEFR_LABEL[s.level]}</p>
      <h1 className="h1 mt-2">Gravações de pronúncia</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Grave sua voz, ouça você mesmo ao lado do nativo e veja o que precisa melhorar. Cada gravação fica guardada aqui para você comparar a evolução ao longo das semanas.
      </p>

      {!canRecordAudio() && (
        <p className="mt-4 rounded-xl border border-bad/50 bg-bad/10 p-3 text-sm">Este navegador não permite gravar áudio. Use o Chrome, o Edge ou o Safari atualizados.</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section aria-labelledby="oque">
          <h2 id="oque" className="font-semibold">O que gravar</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="tablist">
            {([["frases", "💬 Frases do nível"], ["sons", "👄 Sons difíceis"], ["livre", "🗣️ Fala livre"], ["minha", "✏️ Meu texto"]] as const).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={source === id} className={`chip ${source === id ? "chip-on" : ""}`} onClick={() => setSource(id)}>{label}</button>
            ))}
          </div>
          <div className="mt-4">
            <Picker s={s} source={source} onPick={setTarget} current={target} />
          </div>
        </section>

        <section aria-labelledby="gravar" className="lg:sticky lg:top-6 lg:self-start">
          <h2 id="gravar" className="sr-only">Gravar</h2>
          {target ? <Recorder key={target.text + (target.topic ?? "")} s={s} target={target} history={mine} /> : (
            <div className="card text-sm text-muted">Escolha uma frase, um som ou um tema ao lado para começar.</div>
          )}
        </section>
      </div>

      <History s={s} recs={mine} loading={!recs} onRetry={(r) => setTarget({ kind: r.kind, text: r.target, topic: r.topic })} />
    </main>
  );
}

/* ───────────── picking what to say ───────────── */

function Picker({ s, source, onPick, current }: { s: LearnerState; source: Source; onPick: (t: Target) => void; current: Target | null }) {
  const p = pack(s.lang);
  const [seed, setSeed] = useState(0);
  const [custom, setCustom] = useState("");
  const lvl = levelIndex(s.level);

  const phrases = useMemo(() => {
    const near = p.phrases.filter((x) => Math.abs(levelIndex(x.level) - lvl) <= 1);
    return shuffle(near.length ? near : p.phrases, `rec-${seed}`).slice(0, 8).map((x) => ({ kind: "phrase" as const, text: x.ex ?? x.t, pt: x.ex ? x.exPt ?? x.pt : x.pt }));
  }, [p, lvl, seed]);

  const pick = (t: Target) => {
    stopSpeaking();
    onPick(t);
  };
  const isOn = (t: Target) => current?.text === t.text && current?.topic === t.topic;

  if (source === "frases") {
    return (
      <>
        <ul className="grid gap-2">
          {phrases.map((t) => (
            <li key={t.text}>
              <button onClick={() => pick(t)} className={`option w-full text-left ${isOn(t) ? "border-accent" : ""}`}>
                <span lang={s.lang} className="block font-medium">{t.text}</span>
                {t.pt && <span className="block text-sm text-muted">{t.pt}</span>}
              </button>
            </li>
          ))}
        </ul>
        <button className="btn-ghost mt-3 text-sm" onClick={() => setSeed(seed + 1)}>🔀 Outras frases</button>
      </>
    );
  }

  if (source === "sons") {
    return (
      <ul className="grid gap-2">
        {p.pronunciation.map((pr) => {
          const t: Target = { kind: "sound", text: [...new Set(pr.pairs.flat())].join(", "), tip: pr.tip, pt: pr.title };
          return (
            <li key={pr.title}>
              <button onClick={() => pick(t)} className={`option w-full text-left ${isOn(t) ? "border-accent" : ""}`}>
                <span className="block font-semibold">{pr.title}</span>
                <span lang={s.lang} className="block text-sm">{t.text}</span>
                <span className="block text-xs text-muted">{pr.tip}</span>
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  if (source === "livre") {
    const band = lvl <= 1 ? "basic" : lvl <= 3 ? "mid" : "high";
    return (
      <>
        <p className="mb-3 text-sm text-muted">Fale de 30 segundos a 1 minuto em {LANG_BY_CODE[s.lang].name.toLowerCase()}. Não precisa ser perfeito: a IA aponta pronúncia, gramática e o que treinar.</p>
        <ul className="grid gap-2">
          {FREE_TOPICS[band].map((topic) => {
            const t: Target = { kind: "free", text: "", topic };
            return (
              <li key={topic}>
                <button onClick={() => pick(t)} className={`option w-full text-left ${isOn(t) ? "border-accent" : ""}`}>{topic}</button>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) pick({ kind: "custom", text: custom.trim() }); }}>
      <label className="block text-sm">Cole ou escreva o texto que você quer treinar (uma fala de reunião, uma apresentação, a letra de uma música):
        <textarea lang={s.lang} className="input mt-2 min-h-28" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={500} />
      </label>
      <button className="btn-primary mt-3" disabled={!custom.trim()}>Usar este texto</button>
    </form>
  );
}

/* ───────────── recorder ───────────── */

type Phase = "idle" | "recording" | "saving" | "done";

function Recorder({ s, target, history }: { s: LearnerState; target: Target; history: Recording[] }) {
  const tutor = useTutor();
  const free = target.kind === "free";
  const [phase, setPhase] = useState<Phase>("idle");
  const [err, setErr] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const [secs, setSecs] = useState(0);
  const [rec, setRec] = useState<Recording | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState<string | null>(null);
  const stopRef = useRef<null | (() => void)>(null);
  const url = useMemo(() => (rec ? URL.createObjectURL(rec.blob) : null), [rec]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const audioRef = useRef<HTMLAudioElement>(null);

  const previous = history.filter((h) => h.target === target.text && h.topic === target.topic && h.id !== rec?.id);
  const best = previous.map(scoreOf).filter((x): x is number => x != null);

  const say = (rate = 0.9) => target.text && tutorSay(tutor, target.text, { rate });

  async function start() {
    setErr(null);
    setAiErr(null);
    setRec(null);
    stopSpeaking();
    try {
      const audio = await startAudio();
      const recog = canRecognize() ? listenOnce() : null;
      setPhase("recording");
      const t0 = Date.now();
      const tick = setInterval(() => { setLevel(audio.level()); setSecs(Math.floor((Date.now() - t0) / 1000)); }, 120);
      const limit = setTimeout(() => stopRef.current?.(), (free ? 90 : 20) * 1000);
      stopRef.current = async () => {
        stopRef.current = null;
        clearInterval(tick);
        clearTimeout(limit);
        setPhase("saving");
        recog?.stop();
        const [{ blob, mime, seconds }, heard] = await Promise.all([audio.stop(), recog ? recog.result.catch(() => null) : Promise.resolve(null)]);
        const transcript = heard?.transcript ?? "";
        const match = target.text && transcript ? phraseMatch(target.text, transcript) : null;
        const clarity = heard && transcript ? Math.round((heard.confidence || 0.7) * 100) : null;
        const r: Recording = {
          id: `rec-${Date.now()}`, at: Date.now(), lang: s.lang, kind: target.kind, target: target.text, topic: target.topic,
          seconds: Math.round(seconds), mime, blob, transcript, match, clarity,
        };
        await saveRecording(r);
        setRec(r);
        setPhase("done");
        const score = match ?? clarity;
        if (score != null) recordSkill("pronunciation", score, 4);
        recordInteraction({ clarity, speakingSeconds: Math.min(seconds, 90), spoken: true });
      };
    } catch (e) {
      setPhase("idle");
      setErr((e as Error).name === "NotAllowedError" ? "Permita o uso do microfone no navegador para gravar." : "Não deu para acessar o microfone.");
    }
  }

  async function analyze() {
    if (!rec) return;
    setAiBusy(true);
    setAiErr(null);
    try {
      const audio = await blobToBase64(rec.blob);
      const res = await fetch("/api/pronuncia", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang: s.lang, level: s.level, target: rec.target, topic: rec.topic, audio, mime: rec.mime, transcript: rec.transcript || undefined }),
      });
      const data = (await res.json()) as PronFeedback & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Falha na análise.");
      await patchRecording(rec.id, { ai: data });
      setRec({ ...rec, ai: data });
      recordSkill("pronunciation", data.score, 6);
      recordCorrections((data.corrections ?? []).map((c) => ({ original: c.original, correction: c.corrected, topic: "fala livre", explain: c.explanation })));
    } catch (e) {
      setAiErr((e as Error).message);
    }
    setAiBusy(false);
  }

  async function both() {
    await say(0.9);
    audioRef.current?.play();
  }

  async function rate(n: number) {
    if (!rec) return;
    await patchRecording(rec.id, { self: n });
    setRec({ ...rec, self: n });
  }

  const diff = rec && rec.target && rec.transcript ? wordDiff(rec.target, rec.transcript) : null;

  return (
    <div className="card">
      {free ? (
        <>
          <p className="eyebrow">Fala livre</p>
          <p className="mt-1 text-lg font-semibold">{target.topic}</p>
          <p className="mt-1 text-sm text-muted">Responda em {LANG_BY_CODE[s.lang].name.toLowerCase()}, de 30 segundos a 1 minuto.</p>
        </>
      ) : (
        <>
          {target.pt && <p className="eyebrow">{target.pt}</p>}
          <p lang={s.lang} className="mt-1 text-xl font-semibold leading-snug">{target.text}</p>
          {target.tip && <p className="mt-1 text-sm text-muted">💡 {target.tip}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-ghost text-sm" onClick={() => say(0.9)}>🔊 Ouvir {tutor.name}</button>
            <button className="btn-ghost text-sm" onClick={() => say(0.6)}>🐢 Devagar</button>
          </div>
        </>
      )}

      <div className="mt-5 flex items-center gap-4">
        {phase === "recording" ? (
          <button onClick={() => stopRef.current?.()} className="grid h-16 w-16 place-items-center rounded-full bg-bad text-2xl text-white shadow-lg" aria-label="Parar gravação">■</button>
        ) : (
          <button onClick={start} disabled={phase === "saving" || !canRecordAudio()} className="grid h-16 w-16 place-items-center rounded-full bg-accent text-2xl text-accent-ink shadow-lg disabled:opacity-50" aria-label="Gravar">🎤</button>
        )}
        <div className="min-w-0 flex-1 text-sm">
          {phase === "recording" && (
            <>
              <p className="font-semibold text-bad">Gravando · {secs}s</p>
              <div className="bar mt-2" aria-hidden><span style={{ width: `${Math.round(level * 100)}%`, transition: "width 0.1s" }} /></div>
            </>
          )}
          {phase === "idle" && <p className="text-muted">{free ? "Toque para gravar e fale com calma." : "Ouça o nativo, depois toque para gravar e repita."}</p>}
          {phase === "saving" && <p className="text-muted">Salvando…</p>}
          {phase === "done" && <p className="text-muted">Gravado. Ouça e compare abaixo.</p>}
          {best.length > 0 && phase !== "recording" && <p className="mt-1 text-xs text-muted">Você já gravou isto {previous.length}× · melhor nota {Math.max(...best)}</p>}
        </div>
      </div>
      {err && <p className="mt-3 text-sm text-bad">{err}</p>}

      {rec && url && (
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs text-muted">Sua gravação ({rec.seconds}s)</p>
            <audio ref={audioRef} src={url} controls className="mt-1 w-full" />
            {!free && <button className="btn-ghost mt-2 text-sm" onClick={both}>🔁 Nativo e eu em sequência</button>}
          </div>

          {diff && (
            <div className="rounded-xl bg-bg p-3">
              <p className="text-xs text-muted">O que o reconhecimento de voz entendeu de cada palavra</p>
              <p lang={s.lang} className="mt-1 leading-relaxed">
                {diff.map((w, i) => (
                  <span key={i} className={w.ok ? "text-good" : "rounded bg-bad/15 px-0.5 text-bad underline decoration-dotted"}>{w.word} </span>
                ))}
              </p>
              <p className="mt-2 text-sm">Entendi: <i lang={s.lang}>“{rec.transcript}”</i> · {rec.match}% igual</p>
            </div>
          )}
          {free && rec.transcript && (
            <p className="rounded-xl bg-bg p-3 text-sm">Entendi: <i lang={s.lang}>“{rec.transcript}”</i> · {rec.transcript.split(/\s+/).length} palavras em {rec.seconds}s</p>
          )}
          {!rec.transcript && canRecognize() && <p className="text-sm text-muted">O reconhecimento de voz não entendeu nada. Ouça sua gravação e peça a análise da IA.</p>}

          <div>
            <p className="text-sm">Como você avalia esta gravação?</p>
            <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Autoavaliação">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} role="radio" aria-checked={rec.self === n} aria-label={`${n} de 5`} onClick={() => rate(n)} className={`text-2xl ${rec.self && n <= rec.self ? "" : "opacity-30"}`}>⭐</button>
              ))}
            </div>
            <p className="mt-1 text-xs text-muted">Pergunte a si mesmo: o ritmo parece com o do nativo? Algum som saiu “aportuguesado” (vogal extra no fim, TH virando T)?</p>
          </div>

          {rec.ai ? (
            <AiFeedback ai={rec.ai} lang={s.lang} />
          ) : (
            <div>
              <button className="btn-primary" onClick={analyze} disabled={aiBusy}>{aiBusy ? "Analisando o áudio…" : "✨ Análise da IA: o que melhorar"}</button>
              {aiErr && <p className="mt-2 text-sm text-bad">{aiErr}</p>}
            </div>
          )}

          {rec.ai && (
            <TutorBubble tutor={tutor} mood={rec.ai.score >= 75 ? "cheer" : "concerned"} tone={rec.ai.score >= 75 ? "good" : "bad"}>
              <p>{rec.ai.score >= 75 ? "Muito bom! Grave de novo daqui a alguns dias para fixar." : "Treine as palavras marcadas e grave de novo. Você vai ver a diferença."}</p>
            </TutorBubble>
          )}
        </div>
      )}
    </div>
  );
}

function AiFeedback({ ai, lang }: { ai: PronFeedback; lang: string }) {
  return (
    <div className="space-y-3 rounded-xl border border-line p-4 text-sm">
      <div className="flex items-center gap-3">
        <p className={`text-3xl font-black ${ai.score >= 75 ? "text-good" : ai.score >= 50 ? "" : "text-bad"}`}>{ai.score}</p>
        <p className="text-muted">{ai.intelligibility}</p>
      </div>
      {ai.words.length > 0 && (
        <div>
          <p lang={lang} className="leading-relaxed">
            {ai.words.map((w, i) => <span key={i} className={w.ok ? "" : "rounded bg-bad/15 px-0.5 text-bad"}>{w.word} </span>)}
          </p>
          <ul className="mt-2 space-y-1">
            {ai.words.filter((w) => !w.ok && w.tip).map((w, i) => <li key={i}><b lang={lang}>{w.word}</b>: {w.tip}</li>)}
          </ul>
        </div>
      )}
      {ai.rhythm && <p><b>Ritmo e entonação:</b> {ai.rhythm}</p>}
      {ai.corrections && ai.corrections.length > 0 && (
        <div>
          <p className="font-semibold">Correções de gramática e vocabulário</p>
          <ul className="mt-1 space-y-1">
            {ai.corrections.map((c, i) => <li key={i}><s className="text-bad" lang={lang}>{c.original}</s> → <b className="text-good" lang={lang}>{c.corrected}</b><br /><span className="text-muted">{c.explanation}</span></li>)}
          </ul>
        </div>
      )}
      {ai.strengths.length > 0 && <p><b>Pontos fortes:</b> {ai.strengths.join(" · ")}</p>}
      {ai.next_steps.length > 0 && (
        <div>
          <p className="font-semibold">Para a próxima gravação</p>
          <ul className="mt-1 list-disc pl-5">{ai.next_steps.map((n, i) => <li key={i}>{n}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

/* ───────────── history and progress ───────────── */

function History({ s, recs, loading, onRetry }: { s: LearnerState; recs: Recording[]; loading: boolean; onRetry: (r: Recording) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const scored = recs.map((r) => ({ r, score: scoreOf(r) })).filter((x): x is { r: Recording; score: number } => x.score != null);

  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = now - (7 - i) * 7 * 86_400_000;
    const start = end - 7 * 86_400_000;
    // The current week stays open so recordings made after the page loaded count.
    const inWeek = scored.filter((x) => x.r.at > start && (i === 7 - 1 || x.r.at <= end));
    return { label: new Date(end).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), avg: inWeek.length ? Math.round(inWeek.reduce((a, x) => a + x.score, 0) / inWeek.length) : null, n: inWeek.length };
  });

  const byTarget = new Map<string, { r: Recording; score: number }[]>();
  for (const x of scored) {
    if (!x.r.target) continue;
    byTarget.set(x.r.target, [...(byTarget.get(x.r.target) ?? []), x]);
  }
  const evolution = [...byTarget.entries()]
    .filter(([, list]) => list.length >= 2)
    .map(([target, list]) => {
      const sorted = [...list].sort((a, b) => a.r.at - b.r.at);
      return { target, first: sorted[0].score, last: sorted[sorted.length - 1].score, n: list.length };
    })
    .slice(0, 6);

  const totalSecs = recs.reduce((a, r) => a + r.seconds, 0);
  const weak = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of recs) for (const w of r.ai?.words ?? []) if (!w.ok) count.set(w.word.toLowerCase(), (count.get(w.word.toLowerCase()) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [recs]);

  return (
    <section className="mt-10" aria-labelledby="historico">
      <h2 id="historico" className="text-xl font-bold">Sua evolução</h2>
      {loading ? <p className="mt-2 text-sm text-muted">Carregando…</p> : recs.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Nenhuma gravação ainda. A primeira é a mais importante: daqui a um mês você vai querer comparar.</p>
      ) : (
        <>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="card">
              <p className="text-xs text-muted">Gravações</p>
              <p className="text-2xl font-black">{recs.length}</p>
              <p className="text-xs text-muted">{totalSecs < 60 ? `${totalSecs} s` : `${Math.round(totalSecs / 60)} min`} de fala gravada</p>
            </div>
            <div className="card lg:col-span-2">
              <p className="text-xs text-muted">Nota média por semana</p>
              <div className="mt-2 flex h-24 items-end gap-2">
                {weeks.map((w) => (
                  <div key={w.label} className="flex flex-1 flex-col items-center gap-1" title={w.avg == null ? "sem gravações" : `${w.avg} · ${w.n} gravações`}>
                    <div className="flex w-full flex-1 items-end">
                      <div className={`w-full rounded-md ${w.avg == null ? "bg-line/50" : "bg-accent"}`} style={{ height: `${Math.max(4, w.avg ?? 4)}%` }} />
                    </div>
                    <span className="text-[10px] text-muted">{w.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {(evolution.length > 0 || weak.length > 0) && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {evolution.length > 0 && (
                <div className="card">
                  <p className="font-semibold">Antes e depois</p>
                  <ul className="mt-2 space-y-2 text-sm">
                    {evolution.map((e) => (
                      <li key={e.target} className="flex items-center justify-between gap-3">
                        <span lang={s.lang} className="min-w-0 truncate">{e.target}</span>
                        <span className="shrink-0">{e.first} → <b className={e.last >= e.first ? "text-good" : "text-bad"}>{e.last}</b> <span className="text-xs text-muted">({e.n}×)</span></span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {weak.length > 0 && (
                <div className="card">
                  <p className="font-semibold">Palavras para treinar</p>
                  <p className="text-xs text-muted">As que a IA mais marcou nas suas gravações.</p>
                  <div lang={s.lang} className="mt-2 flex flex-wrap gap-2">
                    {weak.map(([w, n]) => <span key={w} className="chip">{w} <span className="text-xs text-muted">{n}×</span></span>)}
                  </div>
                </div>
              )}
            </div>
          )}

          <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
            {recs.slice(0, 60).map((r) => {
              const sc = scoreOf(r);
              return (
                <li key={r.id} className="p-3">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${sc == null ? "bg-bg text-muted" : sc >= 75 ? "bg-good/15 text-good" : sc >= 50 ? "bg-soft" : "bg-bad/15 text-bad"}`}>{sc ?? "–"}</span>
                    <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
                      <p lang={s.lang} className="truncate font-medium">{r.target || r.topic}</p>
                      <p className="text-xs text-muted">{new Date(r.at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} · {r.seconds}s{r.ai ? " · analisada pela IA" : ""}</p>
                    </button>
                    <button className="btn-ghost py-1.5 text-xs" onClick={() => onRetry(r)}>Gravar de novo</button>
                  </div>
                  {open === r.id && <Saved r={r} lang={s.lang} />}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">As gravações ficam guardadas neste aparelho. O progresso (notas e minutos de fala) vai para a sua conta.</p>
        </>
      )}
    </section>
  );
}

function Saved({ r, lang }: { r: Recording; lang: string }) {
  const url = useMemo(() => URL.createObjectURL(r.blob), [r.blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <div className="mt-3 space-y-3 pl-13">
      <audio src={url} controls className="w-full" />
      {r.transcript && <p className="text-sm">Reconhecido: <i lang={lang}>“{r.transcript}”</i></p>}
      {r.ai && <AiFeedback ai={r.ai} lang={lang} />}
      <button className="text-sm text-bad" onClick={() => { if (window.confirm("Apagar esta gravação?")) void deleteRecording(r.id); }}>Apagar gravação</button>
    </div>
  );
}
