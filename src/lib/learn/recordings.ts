"use client";

/**
 * Pronunciation recordings. The audio stays on this device (IndexedDB, it is
 * too big for localStorage and the account sync); scores and feedback live
 * next to it so the history and the progress chart work offline.
 */
import { useSyncExternalStore } from "react";
import type { LangCode } from "@/lib/content";

export type RecKind = "phrase" | "sound" | "free" | "custom";

export interface PronFeedback {
  score: number;
  intelligibility: string;
  heard: string;
  words: { word: string; ok: boolean; tip?: string }[];
  rhythm: string;
  strengths: string[];
  next_steps: string[];
  corrections?: { original: string; corrected: string; explanation: string }[];
}

export interface Recording {
  id: string;
  at: number;
  lang: LangCode;
  kind: RecKind;
  /** What the learner tried to say (empty for free speaking). */
  target: string;
  /** Free-speaking question or topic. */
  topic?: string;
  seconds: number;
  mime: string;
  blob: Blob;
  /** Browser speech recognition, when available. */
  transcript?: string;
  match?: number | null;
  clarity?: number | null;
  /** Self check, 1 to 5 stars. */
  self?: number;
  ai?: PronFeedback;
}

const DB = "fluently-recordings";
const STORE = "recordings";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" }).createIndex("at", "at");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(r.result);
    t.onerror = () => reject(t.error);
  });
}

/* ── tiny external store so every page sees the same list ── */
let cache: Recording[] | null = null;
let loading = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function refresh() {
  if (typeof indexedDB === "undefined") {
    cache = [];
    return emit();
  }
  loading = true;
  try {
    const all = await tx<Recording[]>("readonly", (s) => s.getAll());
    cache = all.sort((a, b) => b.at - a.at);
  } catch {
    cache = [];
  }
  loading = false;
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!cache && !loading) void refresh();
  return () => listeners.delete(l);
}

/** All recordings, newest first; null while loading. */
export function useRecordings(): Recording[] | null {
  return useSyncExternalStore(subscribe, () => cache, () => null);
}

export async function saveRecording(r: Recording) {
  await tx("readwrite", (s) => s.put(r));
  await refresh();
}

export async function patchRecording(id: string, patch: Partial<Recording>) {
  const cur = cache?.find((r) => r.id === id) ?? (await tx<Recording | undefined>("readonly", (s) => s.get(id)));
  if (!cur) return;
  await saveRecording({ ...cur, ...patch });
}

export async function deleteRecording(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  await refresh();
}

export function canRecordAudio(): boolean {
  return typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

/** Starts the microphone. `stop()` resolves with the audio. */
export async function startAudio(): Promise<{ stop: () => Promise<{ blob: Blob; mime: string; seconds: number }>; level: () => number }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((m) => MediaRecorder.isTypeSupported?.(m)) ?? "";
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const started = Date.now();
  rec.start(250);

  // Input level meter (0..1) for the recording animation.
  const ctx = new AudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const buf = new Uint8Array(analyser.frequencyBinCount);
  const level = () => {
    analyser.getByteTimeDomainData(buf);
    let peak = 0;
    for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
    return Math.min(1, peak / 64);
  };

  const stop = () =>
    new Promise<{ blob: Blob; mime: string; seconds: number }>((resolve) => {
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
        const type = rec.mimeType || mime || "audio/webm";
        resolve({ blob: new Blob(chunks, { type }), mime: type, seconds: (Date.now() - started) / 1000 });
      };
      rec.stop();
    });
  return { stop, level };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/** Best score we have for a recording: AI first, then recognizer match, then self check. */
export function scoreOf(r: Recording): number | null {
  if (r.ai) return r.ai.score;
  if (r.match != null && r.target) return r.match;
  if (r.self) return r.self * 20;
  return null;
}
