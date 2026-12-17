"use client";

import { useEffect, useRef, useState } from "react";
import type { Dialogue } from "@/lib/content";
import { LANG_BY_CODE, type LangCode } from "@/lib/content";
import { canRecognize, listenOnce, phraseMatch, speak, stopSpeaking, useSpeechPulse } from "@/lib/learn/speech";
import { Character } from "@/components/tutor/Character";
import { lookFor, type Look } from "@/lib/tutors";
import { recordSkill } from "@/lib/learn/store";

const SCENE_BG: Record<string, string> = {
  greetings: "from-yellow-100 via-amber-100 to-orange-200 dark:from-yellow-900/40 dark:via-amber-900/40 dark:to-orange-900/40",
  intro: "from-sky-200 via-indigo-200 to-violet-200 dark:from-sky-900/50 dark:via-indigo-900/40 dark:to-violet-900/40",
  numbers: "from-lime-100 via-emerald-100 to-teal-200 dark:from-lime-900/40 dark:via-emerald-900/40 dark:to-teal-900/40",
  food: "from-amber-200 via-orange-200 to-rose-200 dark:from-amber-900/50 dark:via-orange-900/40 dark:to-rose-900/40",
  travel: "from-cyan-200 via-teal-200 to-emerald-200 dark:from-cyan-900/50 dark:via-teal-900/40 dark:to-emerald-900/40",
  shopping: "from-pink-200 via-fuchsia-200 to-purple-200 dark:from-pink-900/40 dark:via-fuchsia-900/40 dark:to-purple-900/40",
  routine: "from-orange-100 via-rose-100 to-sky-200 dark:from-orange-900/40 dark:via-rose-900/30 dark:to-sky-900/40",
  work: "from-slate-200 via-indigo-100 to-blue-200 dark:from-slate-800 dark:via-indigo-900/40 dark:to-blue-900/40",
  health: "from-teal-100 via-cyan-100 to-sky-100 dark:from-teal-900/40 dark:via-cyan-900/40 dark:to-sky-900/40",
  social: "from-violet-200 via-purple-200 to-pink-200 dark:from-violet-900/40 dark:via-purple-900/40 dark:to-pink-900/40",
};

/** A few big, faded props so each place reads at a glance (café, shop, clinic…). */
const SCENE_PROPS: Record<string, string> = {
  greetings: "☀️ 🏡 🌳", intro: "🎉 🥤 🎶", numbers: "🕒 📱 📅", food: "☕ 🍽️ 🥐", travel: "🧳 🗺️ 🏨",
  shopping: "👗 🏷️ 🛍️", routine: "⏰ 🛏️ 🚿", work: "💻 📊 ☕", health: "🩺 💊 🏥", social: "🎬 🍿 💬",
};

/** Two speakers never look alike: B is redrawn when it would match A. */
function looksFor(a: string, b: string) {
  const la = lookFor(a);
  let lb = lookFor(b);
  for (let k = 1; k < 6 && (lb.shirt === la.shirt || lb.hairStyle === la.hairStyle); k++) lb = lookFor(`${b}#${k}`);
  return { A: la, B: lb };
}

function Avatar({ name, look, talking, listening }: { name: string; look: Look; talking: boolean; listening?: boolean }) {
  const pulse = useSpeechPulse();
  return (
    <div className={`flex flex-col items-center transition-transform duration-300 ${talking ? "scale-110" : "scale-100 opacity-85"}`}>
      <div className="h-28 w-24 sm:h-40 sm:w-32">
        <Character look={look} talking={talking} mood={listening ? "listening" : "idle"} mouth={talking ? 0.4 + ((pulse * 37) % 60) / 100 : 0} size={128} />
      </div>
      <span className="mt-1 rounded-full bg-white/85 px-2 py-0.5 text-xs font-semibold text-gray-800">{name}</span>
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
  const [listening, setListening] = useState(false);
  const cancel = useRef(false);
  const tag = LANG_BY_CODE[lang].speech;
  const looks = looksFor(d.speakers.A, d.speakers.B);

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
        setListening(true);
        try {
          const r = listenOnce(tag);
          const timer = setTimeout(() => r.stop(), 8000);
          const { transcript, confidence } = await r.result;
          clearTimeout(timer);
          setListening(false);
          const m = phraseMatch(line.t, transcript);
          setScore((s) => ({ ...s, [k]: m }));
          recordSkill("speaking", m, 3);
          if (confidence) recordSkill("pronunciation", Math.round(confidence * 100), 0);
          setHint(transcript ? `Você disse: “${transcript}” · ${m}% de correspondência` : "Não ouvi nada. Seguindo…");
        } catch {
          setListening(false);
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
        <p aria-hidden className="pointer-events-none absolute inset-x-0 top-[12%] text-center text-5xl tracking-[0.6em] opacity-25 sm:text-7xl">{SCENE_PROPS[d.theme]}</p>
        <p className="absolute left-4 top-3 rounded-full bg-black/40 px-3 py-1 text-xs text-white">{d.setting}</p>
        <div className="absolute inset-x-0 bottom-[28%] flex items-end justify-around px-6">
          <Avatar name={d.speakers.A} look={looks.A} talking={playing && cur?.who === "A" && !listening} />
          <Avatar look={looks.B} name={roleplay ? `${d.speakers.B} (você)` : d.speakers.B} talking={playing && cur?.who === "B" && !listening} listening={listening} />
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
