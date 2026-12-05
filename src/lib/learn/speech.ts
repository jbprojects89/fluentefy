"use client";

let defaultLang = "en-US";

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

function pickVoice(lang: string, index: number): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices();
  const exact = all.filter((v) => v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase());
  const prefix = all.filter((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  const list = exact.length ? exact : prefix;
  return list.length ? list[index % list.length] : undefined;
}

export function speak(text: string, opts: { rate?: number; lang?: string; voiceIndex?: number; pitch?: number; onBoundary?: (charIndex: number) => void } = {}) {
  if (!canSpeak()) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang ?? defaultLang;
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1;
    const v = pickVoice(u.lang, opts.voiceIndex ?? 0);
    if (v) u.voice = v;
    if (opts.onBoundary) u.onboundary = (e) => opts.onBoundary?.(e.charIndex);
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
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
