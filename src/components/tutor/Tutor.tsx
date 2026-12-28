"use client";

import { useEffect, useRef } from "react";
import { Character, type Mood } from "./Character";
import { speak, stopSpeaking, useSpeaking, useSpeechPulse, type SpeakOpts } from "@/lib/learn/speech";
import type { Tutor } from "@/lib/tutors";

/** Says a line with the tutor's own voice (accent, pitch, gender) and animates their mouth. */
export function tutorSay(t: Tutor, text: string, opts: SpeakOpts = {}) {
  const clean = text.replace(/\([^)]*\)/g, "").replace(/[*_]/g, "").trim();
  if (!clean) return Promise.resolve();
  return speak(clean, { lang: t.speech, pitch: t.pitch, rate: t.rate, gender: t.gender, owner: t.id, ...opts });
}

/** The tutor's animated character, talking whenever their voice is playing. */
export function TutorAvatar({ tutor, mood = "idle", size = 96 }: { tutor: Tutor; mood?: Mood; size?: number }) {
  const talking = useSpeaking(tutor.id);
  const pulse = useSpeechPulse();
  return <Character look={tutor.look} mood={talking ? (mood === "concerned" ? "concerned" : "idle") : mood} talking={talking} mouth={talking ? 0.4 + ((pulse * 37) % 60) / 100 : 0} size={size} label={`${tutor.name}, ${tutor.city}`} />;
}

/**
 * Tutor with a speech bubble. With `say`, the line is spoken once when it
 * changes (if `autoSpeak`), and a replay button is always shown.
 */
export function TutorBubble({
  tutor,
  mood = "idle",
  title,
  children,
  say,
  sayLang,
  autoSpeak = false,
  size = 72,
  tone = "neutral",
  className = "",
}: {
  tutor: Tutor;
  mood?: Mood;
  title?: string;
  children?: React.ReactNode;
  say?: string;
  sayLang?: string;
  autoSpeak?: boolean;
  size?: number;
  tone?: "neutral" | "good" | "bad";
  className?: string;
}) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!autoSpeak || !say || last.current === say) return;
    last.current = say;
    stopSpeaking();
    tutorSay(tutor, say, sayLang ? { lang: sayLang } : {});
  }, [autoSpeak, say, sayLang, tutor]);

  const toneCls = tone === "good" ? "border-good/50 bg-good/10" : tone === "bad" ? "border-bad/40 bg-bad/10" : "border-line bg-surface";
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <div className="shrink-0"><TutorAvatar tutor={tutor} mood={mood} size={size} /></div>
      <div className={`relative min-w-0 flex-1 rounded-2xl rounded-bl-sm border p-3 text-sm ${toneCls}`} role="status">
        <p className="text-xs font-semibold text-muted">{title ?? `${tutor.name} · ${tutor.flag} ${tutor.city}`}</p>
        {say && (
          <p className="mt-0.5 font-semibold" lang={tutor.lang}>
            {say}
            <button className="ml-2 align-middle text-xs text-accent" onClick={() => tutorSay(tutor, say, sayLang ? { lang: sayLang } : {})} aria-label={`Ouvir ${tutor.name}`}>🔊</button>
          </p>
        )}
        {children && <div className="mt-1">{children}</div>}
      </div>
    </div>
  );
}
