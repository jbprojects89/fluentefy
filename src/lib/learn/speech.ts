"use client";

import { useSyncExternalStore } from "react";

let defaultLang = "en-US";

/* ── who is talking right now (drives the animated characters' mouths) ── */
let speaker: string | null = null;
let pulse = 0;
const talkListeners = new Set<() => void>();
function setSpeaker(next: string | null) {
  speaker = next;
  talkListeners.forEach((l) => l());
}
function subscribeTalk(l: () => void) {
  talkListeners.add(l);
  return () => talkListeners.delete(l);
}

/** True while `owner` is speaking (or anyone, when owner is omitted). */
export function useSpeaking(owner?: string): boolean {
  return useSyncExternalStore(subscribeTalk, () => (owner ? speaker === owner : speaker !== null), () => false);
}

/** Increments on every word boundary while speaking, to bounce the mouth with the words. */
export function useSpeechPulse(): number {
  return useSyncExternalStore(subscribeTalk, () => pulse, () => 0);
}

/** The app shell keeps this in sync with the language being studied. */
export function setSpeechLang(tag: string) {
  defaultLang = tag;
}

export function speechLang() {
  return defaultLang;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

const MALE = /\b(male|man|guy|david|mark|george|daniel|thomas|diego|jorge|pablo|juan|raul|paul|luca|cosimo|stefan|conrad|henri|claude|takumi|keita|ichiro|injoon|hyunsu|yunjie|yunxi|kangkang|liang|arthur|ryan|guy|christopher|eric|roger|alvaro|antonio|benjamin|diego)\b/i;
const FEMALE = /\b(female|woman|aria|jenny|zira|samantha|karen|moira|tessa|serena|kate|susan|hazel|libby|sonia|monica|paulina|helena|laura|elvira|dalia|lucia|amelie|denise|julie|audrey|marie|elsa|isabella|alice|katja|anna|hedda|marlene|kyoko|nanami|haruka|ayumi|sayaka|yuna|sunhi|heami|xiaoxiao|huihui|yaoyao|tingting|meijia|ting-ting)\b/i;

function pickVoice(lang: string, index: number, gender?: "f" | "m"): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices();
  const exact = all.filter((v) => v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase());
  const prefix = all.filter((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  let list = exact.length ? exact : prefix;
  if (gender && list.length > 1) {
    const re = gender === "m" ? MALE : FEMALE;
    const matched = list.filter((v) => re.test(v.name));
    if (matched.length) list = matched;
  }
  return list.length ? list[index % list.length] : undefined;
}

export interface SpeakOpts {
  rate?: number;
  lang?: string;
  voiceIndex?: number;
  pitch?: number;
  gender?: "f" | "m";
  /** Character id shown as talking while this plays. */
  owner?: string;
  onBoundary?: (charIndex: number) => void;
}

export function speak(text: string, opts: SpeakOpts = {}) {
  if (!canSpeak()) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang ?? defaultLang;
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1;
    const v = pickVoice(u.lang, opts.voiceIndex ?? 0, opts.gender);
    if (v) u.voice = v;
    const owner = opts.owner ?? "narrator";
    u.onstart = () => setSpeaker(owner);
    u.onboundary = (e) => {
      pulse++;
      talkListeners.forEach((l) => l());
      opts.onBoundary?.(e.charIndex);
    };
    const end = () => {
      if (speaker === owner) setSpeaker(null);
      resolve();
    };
    u.onend = end;
    u.onerror = end;
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  setSpeaker(null);
}

type Rec = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start: () => void; stop: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }> }) => void;
  onerror: (e: { error: string }) => void; onend: () => void;
};

export function canRecognize(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/** Records one utterance and returns transcript, recognizer confidence (0..1) and duration. */
export function listenOnce(lang = defaultLang): { stop: () => void; result: Promise<{ transcript: string; confidence: number; seconds: number }> } {
  const w = window as unknown as Record<string, new () => Rec>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  const started = Date.now();
  const parts: { t: string; c: number }[] = [];
  const result = new Promise<{ transcript: string; confidence: number; seconds: number }>((resolve, reject) => {
    rec.onresult = (e) => {
      parts.length = 0;
      for (let i = 0; i < e.results.length; i++) parts.push({ t: e.results[i][0].transcript, c: e.results[i][0].confidence });
    };
    rec.onerror = (e) => (e.error === "no-speech" ? null : reject(new Error(e.error)));
    rec.onend = () => {
      const transcript = parts.map((p) => p.t).join(" ").trim();
      const confidence = parts.length ? parts.reduce((a, p) => a + (p.c || 0.7), 0) / parts.length : 0;
      resolve({ transcript, confidence, seconds: (Date.now() - started) / 1000 });
    };
  });
  rec.start();
  return { stop: () => rec.stop(), result };
}

const CJK = /[぀-ヿ㐀-鿿가-힯]/;

function tokens(s: string): string[] {
  const clean = s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}' ]/gu, " ");
  // Chinese, Japanese and Korean: compare character by character.
  if (CJK.test(clean)) return Array.from(clean.replace(/\s+/g, ""));
  return clean.split(/\s+/).filter(Boolean);
}

/** Word-level (or character-level for CJK) similarity between target and recognized speech, 0..100. */
export function phraseMatch(target: string, said: string): number {
  const a = tokens(target);
  const b = tokens(said);
  if (!a.length) return 0;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const lcs = dp[a.length][b.length];
  return Math.round((lcs / Math.max(a.length, b.length)) * 100);
}

/** Marks which words of the target were recognized, keeping the target's own spelling. */
export function wordDiff(target: string, said: string): { word: string; ok: boolean }[] {
  const display = target.split(/\s+/).filter(Boolean);
  const norm = display.map((w) => tokens(w).join(""));
  const b = tokens(said);
  // CJK has no spaces: fall back to a single block scored as a whole.
  if (CJK.test(target)) return [{ word: target, ok: phraseMatch(target, said) >= 70 }];
  const n = norm.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = norm[i - 1] && norm[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const ok = new Array(n).fill(false);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (norm[i - 1] && norm[i - 1] === b[j - 1]) {
      ok[i - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  return display.map((word, i) => ({ word, ok: ok[i] || !norm[i] }));
}
