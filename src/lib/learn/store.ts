"use client";

/**
 * Learner state persisted in localStorage. The shape mirrors the Supabase
 * tables (users, user_cefr_progress, flashcards, whatsapp_messages) so a sync
 * layer can push it later; recordInteraction() follows the exact rules of the
 * SQL function process_whatsapp_progress.
 */
import { useSyncExternalStore } from "react";
import { CEFR, MODULE_BY_LEVEL, ewma, nextLevel, readyForFinalExam, type Cefr } from "@/lib/curriculum";
import { STARTER_DECK } from "./content";
import { isActiveWord, newCard, review, intervalModifier, retention, type Card, type Grade, type ReviewLog } from "./srs";

export type LevelStatus = "LOCKED" | "IN_PROGRESS" | "EXAM_READY" | "PASSED";

export interface LevelProgress {
  status: LevelStatus;
  activeWords: number;
  writing: number | null;
  listening: number | null;
  clarity: number | null;
  speakingMinutes: number;
  interactions: number;
  examScore: number | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "tutor";
  text: string;
  feedback?: string;
  media?: "TEXT" | "AUDIO";
  details?: {
    accuracy_score: number;
    native_phrasing: string;
    cefr_demonstrated: string;
    errors: { original: string; correction: string; rule_tag: string; explanation_pt: string }[];
  };
  system?: boolean;
  at: number;
}

export interface LearnerState {
  version: 1;
  onboarded: boolean;
  level: Cefr;
  streak: number;
  longestStreak: number;
  lastStudyDate: string | null; // YYYY-MM-DD local
  progress: Record<Cefr, LevelProgress>;
  cards: Card[];
  reviewLog: ReviewLog[];
  plan: { date: string; done: string[] };
  chat: ChatMessage[];
  events: { at: number; text: string }[];
}

const KEY = "fluente.learner.v1";

function emptyProgress(status: LevelStatus): LevelProgress {
  return { status, activeWords: 0, writing: null, listening: null, clarity: null, speakingMinutes: 0, interactions: 0, examScore: null };
}

function seedCards(level: Cefr): Card[] {
  const now = Date.now();
  return STARTER_DECK[level].map((s, i) =>
    newCard({ front: s.front, back: s.back, example: s.example, ipa: s.ipa, cefr: level, origin: "SEED", createdAt: now + i }, now),
  );
}

export function initialState(level: Cefr = "PRE_A1"): LearnerState {
  const idx = CEFR.indexOf(level);
  const progress = Object.fromEntries(
    CEFR.map((c, i) => [c, emptyProgress(i < idx ? "PASSED" : i === idx ? "IN_PROGRESS" : "LOCKED")]),
  ) as Record<Cefr, LevelProgress>;
  return {
    version: 1,
    onboarded: false,
    level,
    streak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    progress,
    cards: seedCards(level),
    reviewLog: [],
    plan: { date: today(), done: [] },
    chat: [],
    events: [],
  };
}

export function today(d = new Date()): string {
  return d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
}

function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return today(d);
}

/* ───────────── external store ───────────── */

let state: LearnerState | null = null;
const listeners = new Set<() => void>();

function load(): LearnerState {
  if (state) return state;
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
    state = raw ? (JSON.parse(raw) as LearnerState) : initialState();
  } catch {
    state = initialState();
  }
  if (state.plan.date !== today()) state = { ...state, plan: { date: today(), done: [] } };
  return state;
}

function save(next: LearnerState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota or private mode: keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns null during SSR / first paint so pages can show a loading state. */
export function useLearner(): LearnerState | null {
  return useSyncExternalStore<LearnerState | null>(subscribe, load, () => null);
}

export function getLearner(): LearnerState {
  return load();
}

function update(fn: (s: LearnerState) => LearnerState) {
  save(fn(load()));
}

/* ───────────── actions ───────────── */

function touchStreak(s: LearnerState): LearnerState {
  const t = today();
  if (s.lastStudyDate === t) return s;
  const streak = s.lastStudyDate === yesterday() ? s.streak + 1 : 1;
  return { ...s, streak, longestStreak: Math.max(s.longestStreak, streak), lastStudyDate: t };
}

function logEvent(s: LearnerState, text: string): LearnerState {
  return { ...s, events: [{ at: Date.now(), text }, ...s.events].slice(0, 30) };
}

export function startAtLevel(level: Cefr) {
  const fresh = initialState(level);
  update((s) => ({
    ...fresh,
    onboarded: true,
    // keep anything the learner already built
    cards: [...s.cards.filter((c) => c.origin !== "SEED"), ...fresh.cards],
    streak: s.streak,
    longestStreak: s.longestStreak,
    lastStudyDate: s.lastStudyDate,
    events: [{ at: Date.now(), text: `Trilha iniciada no ${level.replace("_", "-")}` }, ...s.events],
  }));
}

export interface Interaction {
  accuracy?: number | null; // writing accuracy 0..100
  clarity?: number | null; // phonetic clarity 0..100
  listening?: number | null; // comprehension 0..100
  speakingSeconds?: number;
  newVocab?: { front_text: string; back_text: string; example_sentence?: string; ipa_phonetic?: string }[];
  origin?: Card["origin"];
}

export interface InteractionResult {
  newWords: number;
  examUnlocked: boolean;
}

/** Same rules as process_whatsapp_progress (SQL). */
export function recordInteraction(i: Interaction): InteractionResult {
  let result: InteractionResult = { newWords: 0, examUnlocked: false };
  update((s0) => {
    let s = touchStreak(s0);
    const lvl = s.level;
    const p = { ...s.progress[lvl] };
    if (i.accuracy != null) p.writing = p.writing == null ? i.accuracy : ewma(p.writing, i.accuracy);
    if (i.clarity != null) p.clarity = p.clarity == null ? i.clarity : ewma(p.clarity, i.clarity);
    if (i.listening != null) p.listening = p.listening == null ? i.listening : ewma(p.listening, i.listening);
    p.speakingMinutes = Math.round((p.speakingMinutes + (i.speakingSeconds ?? 0) / 60) * 100) / 100;
    p.interactions += 1;

    const existing = new Set(s.cards.map((c) => c.front.toLowerCase()));
    const added: Card[] = [];
    for (const v of i.newVocab ?? []) {
      if (!v.front_text?.trim() || existing.has(v.front_text.trim().toLowerCase())) continue;
      existing.add(v.front_text.trim().toLowerCase());
      added.push(
        newCard({ front: v.front_text.trim(), back: v.back_text, example: v.example_sentence, ipa: v.ipa_phonetic, cefr: lvl, origin: i.origin ?? "WHATSAPP" }),
      );
    }
    p.activeWords += added.length;
    result = { newWords: added.length, examUnlocked: false };

    const ready = readyForFinalExam(MODULE_BY_LEVEL[lvl].milestones, {
      activeWords: p.activeWords,
      writingPct: p.writing ?? 0,
      listeningPct: p.listening ?? 0,
      speakingMinutes: p.speakingMinutes,
      clarityPct: p.clarity ?? 0,
    });
    if (ready && p.status === "IN_PROGRESS") {
      p.status = "EXAM_READY";
      result.examUnlocked = true;
      s = logEvent(s, `Exame final do ${lvl.replace("_", "-")} liberado`);
    }
    if (added.length) s = logEvent(s, `+${added.length} ${added.length === 1 ? "expressão" : "expressões"} no seu baralho`);
    return { ...s, progress: { ...s.progress, [lvl]: p }, cards: [...s.cards, ...added] };
  });
  return result;
}

export function reviewCard(id: string, grade: Grade) {
  update((s0) => {
    const s = touchStreak(s0);
    const card = s.cards.find((c) => c.id === id);
    if (!card) return s;
    const mod = intervalModifier(retention(s.reviewLog).rate);
    const updated = review(card, grade, mod);
    const becameActive = !isActiveWord(card) && isActiveWord(updated);
    const p = { ...s.progress[s.level] };
    if (becameActive) p.activeWords += 1;
    return {
      ...s,
      progress: { ...s.progress, [s.level]: p },
      cards: s.cards.map((c) => (c.id === id ? updated : c)),
      reviewLog: [...s.reviewLog, { at: Date.now(), cardId: id, grade, mature: card.interval >= 1 }].slice(-2000),
    };
  });
}

export function addCards(cards: Interaction["newVocab"], origin: Card["origin"] = "INGEST"): number {
  return recordInteraction({ newVocab: cards, origin }).newWords;
}

export function togglePlanBlock(id: string) {
  update((s0) => {
    const s = s0.plan.date === today() ? s0 : { ...s0, plan: { date: today(), done: [] } };
    const done = s.plan.done.includes(id) ? s.plan.done.filter((d) => d !== id) : [...s.plan.done, id];
    return touchStreak({ ...s, plan: { ...s.plan, done } });
  });
}

export function addChat(msgs: ChatMessage[]) {
  update((s) => ({ ...s, chat: [...s.chat, ...msgs].slice(-80) }));
}

export function clearChat() {
  update((s) => ({ ...s, chat: [] }));
}

/** Final exam: promotes when milestones are met and score ≥ min. */
export function recordFinalExam(score: number): { passed: boolean; next: Cefr | null } {
  let out = { passed: false, next: null as Cefr | null };
  update((s0) => {
    let s = touchStreak(s0);
    const lvl = s.level;
    const mod = MODULE_BY_LEVEL[lvl];
    const p = { ...s.progress[lvl], examScore: Math.max(s.progress[lvl].examScore ?? 0, score) };
    const passed = p.status === "EXAM_READY" && score >= mod.milestones.examPct;
    if (!passed) return logEvent({ ...s, progress: { ...s.progress, [lvl]: p } }, `Exame ${lvl.replace("_", "-")}: ${score}%`);
    p.status = "PASSED";
    const nxt = nextLevel(lvl);
    const progress = { ...s.progress, [lvl]: p };
    if (nxt) progress[nxt] = { ...progress[nxt], status: "IN_PROGRESS" };
    out = { passed: true, next: nxt };
    s = logEvent({ ...s, progress, level: nxt ?? lvl, cards: nxt ? [...s.cards, ...seedCards(nxt)] : s.cards }, nxt ? `Promovido para ${nxt}` : "C2 concluído");
    return s;
  });
  return out;
}

export function resetAll() {
  save(initialState());
}
