"use client";

import { useEffect, useRef, useState } from "react";
import type { Dialogue } from "@/lib/content";
import { LANG_BY_CODE, type LangCode } from "@/lib/content";
import { canRecognize, listenOnce, phraseMatch, speak, stopSpeaking } from "@/lib/learn/speech";
import { recordSkill } from "@/lib/learn/store";

const SCENE_BG: Record<string, string> = {
  food: "from-amber-200 via-orange-200 to-rose-200 dark:from-amber-900/50 dark:via-orange-900/40 dark:to-rose-900/40",
  intro: "from-sky-200 via-indigo-200 to-violet-200 dark:from-sky-900/50 dark:via-indigo-900/40 dark:to-violet-900/40",
  travel: "from-cyan-200 via-teal-200 to-emerald-200 dark:from-cyan-900/50 dark:via-teal-900/40 dark:to-emerald-900/40",
  work: "from-slate-200 via-indigo-100 to-blue-200 dark:from-slate-800 dark:via-indigo-900/40 dark:to-blue-900/40",
};

function Avatar({ name, talking, side, tone }: { name: string; talking: boolean; side: "A" | "B"; tone: string }) {
  return (
    <div className={`flex flex-col items-center transition-transform duration-300 ${talking ? "scale-110" : "scale-100 opacity-80"}`}>
      <svg viewBox="0 0 120 140" className="h-24 w-20 sm:h-36 sm:w-28" aria-hidden>
        <ellipse cx="60" cy="132" rx="38" ry="6" fill="black" opacity="0.08" />
        <path d={side === "A" ? "M20 140c0-34 18-52 40-52s40 18 40 52z" : "M18 140c0-36 20-54 42-54s42 18 42 54z"} fill={tone} />
        <circle cx="60" cy="52" r="32" fill="#f5d0b5" />
        <path d={side === "A" ? "M28 50c0-22 14-34 32-34s32 12 32 34c-8-10-20-14-32-14s-24 4-32 14z" : "M30 44c2-18 14-28 30-28s28 10 30 28c-10-6-18-8-30-8s-20 2-30 8z"} fill={side === "A" ? "#3f2a1d" : "#111827"} />
        <circle cx="48" cy="54" r="3.5" fill="#1f2937" />
        <circle cx="72" cy="54" r="3.5" fill="#1f2937" />
        <ellipse cx="60" cy="68" rx={talking ? 7 : 6} ry={talking ? 5 : 1.6} fill="#9f1239">
          {talking && <animate attributeName="ry" values="1.5;5;2;6;1.5" dur="0.45s" repeatCount="indefinite" />}
        </ellipse>
      </svg>
      <span className="mt-1 rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold text-gray-800">{name}</span>
    </div>
  );
}

/**
 * A "conversation video": animated scene with two characters, distinct voices,
 * karaoke subtitles in the target language and an optional Portuguese track.
 * Roleplay mode lets the learner speak one of the roles.
 */
export function DialoguePlayer({ d, lang }: { d: Dialogue; lang: LangCode }) {
  const [i, setI] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [showPt, setShowPt] = useState(true);
  const [roleplay, setRoleplay] = useState(false);
  const [score, setScore] = useState<Record<number, number>>({});
  const [hint, setHint] = useState<string | null>(null);
  const cancel = useRef(false);
  const tag = LANG_BY_CODE[lang].speech;

  useEffect(() => () => { cancel.current = true; stopSpeaking(); }, []);

  async function play(from = 0) {
    cancel.current = false;
    setPlaying(true);
    for (let k = from; k < d.lines.length; k++) {
      if (cancel.current) break;
      setI(k);
      const line = d.lines[k];
      if (roleplay && line.who === "B" && canRecognize()) {
        setHint("Sua vez: fale a frase em voz alta 🎤");
        try {
          const r = listenOnce(tag);
          const timer = setTimeout(() => r.stop(), 8000);
          const { transcript, confidence } = await r.result;
          clearTimeout(timer);
          const m = phraseMatch(line.t, transcript);
          setScore((s) => ({ ...s, [k]: m }));
          recordSkill("speaking", m, 3);
          if (confidence) recordSkill("pronunciation", Math.round(confidence * 100), 0);
          setHint(transcript ? `Você disse: “${transcript}” · ${m}% de correspondência` : "Não ouvi nada. Seguindo…");
        } catch {
          setHint("Microfone indisponível. Seguindo com o áudio.");
          await speak(line.t, { lang: tag, rate, voiceIndex: 1, pitch: 0.9 });
        }
      } else {
        setHint(null);
        await speak(line.t, { lang: tag, rate, voiceIndex: line.who === "A" ? 0 : 1, pitch: line.who === "A" ? 1.1 : 0.9 });
      }
      await new Promise((r) => setTimeout(r, 350));
    }
    setPlaying(false);
    if (!cancel.current) {
      setI(d.lines.length);
      recordSkill("listening", 80, 8);
    }
  }

  function stop() {
    cancel.current = true;
    stopSpeaking();
    setPlaying(false);
  }

  const cur = d.lines[i];
  const finished = i >= d.lines.length;
  const avg = Object.values(score).length ? Math.round(Object.values(score).reduce((a, b) => a + b, 0) / Object.values(score).length) : null;

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className={`relative aspect-video bg-gradient-to-br ${SCENE_BG[d.theme] ?? SCENE_BG.intro}`}>
        <p className="absolute left-4 top-3 rounded-full bg-black/40 px-3 py-1 text-xs text-white">{d.setting}</p>
        <div className="absolute inset-x-0 bottom-[28%] flex items-end justify-around px-6">
          <Avatar name={d.speakers.A} side="A" tone="#6366f1" talking={playing && cur?.who === "A"} />
          <Avatar name={roleplay ? `${d.speakers.B} (você)` : d.speakers.B} side="B" tone="#f43f5e" talking={playing && cur?.who === "B"} />
        </div>
        <div className="absolute inset-x-0 bottom-0 min-h-[26%] bg-black/70 px-4 py-3 text-center text-white">
          {cur ? (
            <>
              <p lang={lang} className="text-base font-semibold sm:text-xl">{cur.t}</p>
              {cur.rom && <p className="text-xs opacity-80 sm:text-sm">{cur.rom}</p>}
              {showPt && <p className="text-xs opacity-80 sm:text-sm">{cur.pt}</p>}
            </>
          ) : finished ? (
            <p className="text-sm">Fim da cena{avg !== null ? ` · sua fala: ${avg}% de correspondência` : ""} 🎬</p>
          ) : (
            <p className="text-sm opacity-90">▶ Aperte play para assistir à cena</p>
          )}
        </div>
        {!playing && (
          <button onClick={() => play(finished ? 0 : Math.max(0, i))} className="absolute left-1/2 top-[38%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-indigo-700 shadow-xl hover:scale-105" aria-label={finished ? "Assistir de novo" : "Play"}>
            {finished ? "↺" : "▶"}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line p-3 text-sm">
        {playing ? <button className="btn-ghost py-1.5" onClick={stop}>■ Parar</button> : <button className="btn-ghost py-1.5" onClick={() => { setI(-1); setScore({}); play(0); }}>↺ Do início</button>}
        <label className="flex items-center gap-1 text-muted">
          Velocidade
          <select className="rounded-lg border border-line bg-surface px-2 py-1 text-ink" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
            <option value={0.6}>0,6×</option>
            <option value={0.75}>0,75×</option>
            <option value={0.9}>normal</option>
            <option value={1.1}>1,1×</option>
          </select>
        </label>
        <button className={`chip ${showPt ? "chip-on" : ""}`} onClick={() => setShowPt(!showPt)}>Legenda PT</button>
        {canRecognize() && <button className={`chip ${roleplay ? "chip-on" : ""}`} onClick={() => setRoleplay(!roleplay)} disabled={playing}>🎤 Interpretar {d.speakers.B}</button>}
      </div>
      {hint && <p className="border-t border-line px-4 py-2 text-sm text-muted" role="status">{hint}</p>}
      <details className="border-t border-line px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium">Transcrição completa</summary>
        <ol className="mt-2 space-y-2">
          {d.lines.map((l, k) => (
            <li key={k} className={`rounded-lg p-2 ${k === i ? "bg-soft" : ""}`}>
              <button className="text-left" onClick={() => speak(l.t, { lang: tag, rate, voiceIndex: l.who === "A" ? 0 : 1 })}>
                <b>{d.speakers[l.who]}:</b> <span lang={lang}>{l.t}</span> {score[k] !== undefined && <span className="text-xs text-muted">({score[k]}%)</span>}
                {l.rom && <span className="block text-xs text-muted">{l.rom}</span>}
                <span className="block text-muted">{l.pt}</span>
              </button>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
