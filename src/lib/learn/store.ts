"use client";

/**
 * Learner state persisted in localStorage, one profile per language plus a
 * small global preferences record. The per-language shape mirrors the Supabase
 * tables (users, user_cefr_progress, flashcards, whatsapp_messages); every
 * write is reported to src/lib/sync so a signed-in account syncs it. recordInteraction() follows the exact rules of the
 * SQL function process_whatsapp_progress.
 */
import { useSyncExternalStore } from "react";
import { CEFR, MODULE_BY_LEVEL, ewma, nextLevel, readyForFinalExam, type Cefr } from "@/lib/curriculum";
import { pack, type LangCode, type Question } from "@/lib/content";
import { STARTER_DECK } from "./content";
import { tutorFor, type Tutor } from "@/lib/tutors";
import { markChanged } from "@/lib/sync/local";
import { emptyStudy, type DiaryEntry, type PlanConfig, type StudyState } from "./studyplan";
import { addMistake, dismissMistake, fromCorrection, fromQuestion, mistakeId, passMistake, type Mistake } from "./mistakes";
import { isActiveWord, newCard, review, intervalModifier, retention, type Card, type Grade, type ReviewLog } from "./srs";

export type LevelStatus = "LOCKED" | "IN_PROGRESS" | "EXAM_READY" | "PASSED";
export type SkillKey = "listening" | "speaking" | "pronunciation" | "reading" | "writing";

export const SKILL_KEYS: { key: SkillKey; label: string; icon: string }[] = [
  { key: "listening", label: "Listening", icon: "🎧" },
  { key: "speaking", label: "Speaking", icon: "🗣️" },
  { key: "pronunciation", label: "Pronúncia", icon: "👄" },
  { key: "reading", label: "Reading", icon: "📖" },
  { key: "writing", label: "Writing", icon: "✍️" },
];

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
  version: 2;
  lang: LangCode;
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
  xp: number;
  skills: Record<SkillKey, number | null>;
  lessonsDone: string[];
  exams: { at: number; level: Cefr; score: number; kind: "final" | "mock" }[];
  /** Study plan, checkmarks, diary and weekly reviews (see ./studyplan). */
  study?: StudyState;
  /** Mistake notebook (see ./mistakes). */
  mistakes?: Mistake[];
}

export interface Prefs {
  lang: LangCode;
  started: LangCode[];
  dailyGoalXp: number;
  xpByDay: Record<string, number>;
  /** Chosen tutor id per language (see src/lib/tutors.ts). */
  tutors?: Partial<Record<LangCode, string>>;
}

const PREFS_KEY = "fluently.prefs.v1";
const keyFor = (lang: LangCode) => `fluently.learner.${lang}.v2`;

function emptyProgress(status: LevelStatus): LevelProgress {
  return { status, activeWords: 0, writing: null, listening: null, clarity: null, speakingMinutes: 0, interactions: 0, examScore: null };
}

export function seedCards(lang: LangCode, level: Cefr): Card[] {
  const now = Date.now();
  const fromPack = pack(lang)
    .phrases.filter((p) => p.level === level)
    .map((p, i) => newCard({ front: p.t, back: p.pt, example: p.ex, ipa: p.rom, cefr: level, origin: "SEED", createdAt: now + i, id: `SEED-${lang}-${p.t}` }, now));
  const extra =
    lang === "en"
      ? STARTER_DECK[level].map((s, i) => newCard({ front: s.front, back: s.back, example: s.example, ipa: s.ipa, cefr: level, origin: "SEED", createdAt: now + 100 + i }, now))
      : [];
  const seen = new Set<string>();
  return [...fromPack, ...extra].filter((c) => (seen.has(c.front.toLowerCase()) ? false : (seen.add(c.front.toLowerCase()), true)));
}

export function initialState(lang: LangCode = "en", level: Cefr = "PRE_A1"): LearnerState {
  const idx = CEFR.indexOf(level);
  const progress = Object.fromEntries(
    CEFR.map((c, i) => [c, emptyProgress(i < idx ? "PASSED" : i === idx ? "IN_PROGRESS" : "LOCKED")]),
  ) as Record<Cefr, LevelProgress>;
  return {
    version: 2,
    lang,
    onboarded: false,
    level,
    streak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    progress,
    cards: seedCards(lang, level),
    reviewLog: [],
    plan: { date: today(), done: [] },
    chat: [],
    events: [],
    xp: 0,
    skills: { listening: null, speaking: null, pronunciation: null, reading: null, writing: null },
    lessonsDone: [],
    exams: [],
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

let prefs: Prefs | null = null;
const states = new Map<LangCode, LearnerState>();
const listeners = new Set<() => void>();
const hasWindow = () => typeof window !== "undefined";

function read<T>(key: string): T | null {
  try {
    const raw = hasWindow() ? localStorage.getItem(key) : null;
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    markChanged(key);
  } catch {
    /* quota or private mode: keep in memory */
  }
}

/** Drops the in-memory copies after the sync engine rewrote localStorage. */
export function reloadFromStorage() {
  prefs = null;
  states.clear();
  listeners.forEach((l) => l());
}

function loadPrefs(): Prefs {
  if (prefs) return prefs;
  prefs = read<Prefs>(PREFS_KEY) ?? { lang: "en", started: [], dailyGoalXp: 50, xpByDay: {} };
  return prefs;
}

function savePrefs(next: Prefs) {
  prefs = next;
  write(PREFS_KEY, next);
  listeners.forEach((l) => l());
}

/** Upgrades a v1 (English-only) profile to v2. */
function migrate(raw: Partial<LearnerState> & { version?: number }, lang: LangCode): LearnerState {
  const base = initialState(lang, (raw.level as Cefr) ?? "PRE_A1");
  return { ...base, ...raw, version: 2, lang, skills: raw.skills ?? base.skills, xp: raw.xp ?? 0, lessonsDone: raw.lessonsDone ?? [], exams: raw.exams ?? [] } as LearnerState;
}

function loadLang(lang: LangCode): LearnerState {
  const hit = states.get(lang);
  if (hit) return hit;
  let s = read<LearnerState>(keyFor(lang));
  if (!s && lang === "en") {
    const legacy = read<LearnerState>("fluente.learner.v1");
    if (legacy) s = migrate(legacy, "en");
  }
  let st = s ? (s.version === 2 ? s : migrate(s, lang)) : initialState(lang);
  if (st.plan.date !== today()) st = { ...st, plan: { date: today(), done: [] } };
  states.set(lang, st);
  return st;
}

function load(): LearnerState {
  return loadLang(loadPrefs().lang);
}

function save(next: LearnerState) {
  states.set(next.lang, next);
  write(keyFor(next.lang), next);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("fluently.")) {
      prefs = null;
      states.clear();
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

export function usePrefs(): Prefs | null {
  return useSyncExternalStore<Prefs | null>(subscribe, loadPrefs, () => null);
}

export function getLearner(): LearnerState {
  return load();
}

/** Summary of every language the learner has started (for the profile page). */
export function allProfiles(): LearnerState[] {
  return loadPrefs().started.map(loadLang);
}

function update(fn: (s: LearnerState) => LearnerState) {
  save(fn(load()));
}

/* ───────────── actions ───────────── */

export function setLanguage(lang: LangCode) {
  const p = loadPrefs();
  savePrefs({ ...p, lang });
}

function touchStreak(s: LearnerState): LearnerState {
  const t = today();
  if (s.lastStudyDate === t) return s;
  const streak = s.lastStudyDate === yesterday() ? s.streak + 1 : 1;
  return { ...s, streak, longestStreak: Math.max(s.longestStreak, streak), lastStudyDate: t };
}

function logEvent(s: LearnerState, text: string): LearnerState {
  return { ...s, events: [{ at: Date.now(), text }, ...s.events].slice(0, 30) };
}

function bumpXp(s: LearnerState, n: number): LearnerState {
  if (n <= 0) return s;
  const p = loadPrefs();
  const t = today();
  prefs = { ...p, xpByDay: { ...p.xpByDay, [t]: (p.xpByDay[t] ?? 0) + n } };
  write(PREFS_KEY, prefs);
  return { ...s, xp: s.xp + n };
}

export function addXp(n: number) {
  update((s) => bumpXp(touchStreak(s), n));
}

export function startAtLevel(level: Cefr) {
  const p = loadPrefs();
  const lang = p.lang;
  const fresh = initialState(lang, level);
  update((s) => ({
    ...fresh,
    onboarded: true,
    cards: [...s.cards.filter((c) => c.origin !== "SEED"), ...fresh.cards],
    streak: s.streak,
    longestStreak: s.longestStreak,
    lastStudyDate: s.lastStudyDate,
    xp: s.xp,
    skills: s.skills,
    lessonsDone: s.lessonsDone,
    exams: s.exams,
    study: s.study,
    mistakes: s.mistakes,
    events: [{ at: Date.now(), text: `Trilha iniciada no ${level.replace("_", "-")}` }, ...s.events],
  }));
  if (!p.started.includes(lang)) savePrefs({ ...loadPrefs(), started: [...loadPrefs().started, lang] });
}

/** Updates one of the 5 skill scores (0..100) with the same 85/15 moving average. */
export function recordSkill(skill: SkillKey, score: number, xp = 5) {
  update((s0) => {
    const s = touchStreak(s0);
    const prev = s.skills[skill];
    const p = { ...s.progress[s.level] };
    if (skill === "listening" || skill === "reading") p.listening = p.listening == null ? score : ewma(p.listening, score);
    if (skill === "writing") p.writing = p.writing == null ? score : ewma(p.writing, score);
    if (skill === "pronunciation") p.clarity = p.clarity == null ? score : ewma(p.clarity, score);
    return bumpXp({ ...s, progress: { ...s.progress, [s.level]: p }, skills: { ...s.skills, [skill]: prev == null ? score : ewma(prev, score) } }, xp);
  });
}

export interface Interaction {
  accuracy?: number | null; // writing accuracy 0..100
  clarity?: number | null; // phonetic clarity 0..100
  listening?: number | null; // comprehension 0..100
  speakingSeconds?: number;
  newVocab?: { front_text: string; back_text: string; example_sentence?: string; ipa_phonetic?: string }[];
  origin?: Card["origin"];
  spoken?: boolean;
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
    const skills = { ...s.skills };
    if (i.accuracy != null) {
      p.writing = p.writing == null ? i.accuracy : ewma(p.writing, i.accuracy);
      const k: SkillKey = i.spoken ? "speaking" : "writing";
      skills[k] = skills[k] == null ? i.accuracy : ewma(skills[k]!, i.accuracy);
    }
    if (i.clarity != null) {
      p.clarity = p.clarity == null ? i.clarity : ewma(p.clarity, i.clarity);
      skills.pronunciation = skills.pronunciation == null ? i.clarity : ewma(skills.pronunciation, i.clarity);
    }
    if (i.listening != null) {
      p.listening = p.listening == null ? i.listening : ewma(p.listening, i.listening);
      skills.listening = skills.listening == null ? i.listening : ewma(skills.listening, i.listening);
    }
    p.speakingMinutes = Math.round((p.speakingMinutes + (i.speakingSeconds ?? 0) / 60) * 100) / 100;
    p.interactions += 1;

    const existing = new Set(s.cards.map((c) => c.front.toLowerCase()));
    const added: Card[] = [];
    for (const v of i.newVocab ?? []) {
      if (!v.front_text?.trim() || existing.has(v.front_text.trim().toLowerCase())) continue;
      existing.add(v.front_text.trim().toLowerCase());
      added.push(
        newCard({ id: `${i.origin ?? "WHATSAPP"}-${s.lang}-${v.front_text.trim()}`, front: v.front_text.trim(), back: v.back_text, example: v.example_sentence, ipa: v.ipa_phonetic, cefr: lvl, origin: i.origin ?? "WHATSAPP" }),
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
    s = bumpXp(s, 10 + added.length * 2);
    return { ...s, skills, progress: { ...s.progress, [lvl]: p }, cards: [...s.cards, ...added] };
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
    return bumpXp(
      {
        ...s,
        progress: { ...s.progress, [s.level]: p },
        cards: s.cards.map((c) => (c.id === id ? updated : c)),
        reviewLog: [...s.reviewLog, { at: Date.now(), cardId: id, grade, mature: card.interval >= 1 }].slice(-2000),
      },
      grade >= 2 ? 2 : 1,
    );
  });
}

export function addCards(cards: Interaction["newVocab"], origin: Card["origin"] = "INGEST"): number {
  return recordInteraction({ newVocab: cards, origin }).newWords;
}

export function completeLesson(id: string, scorePct: number) {
  update((s0) => {
    const s = touchStreak(s0);
    const first = !s.lessonsDone.includes(id);
    const next = logEvent({ ...s, lessonsDone: first ? [...s.lessonsDone, id] : s.lessonsDone }, `Lição concluída: ${scorePct}%`);
    return bumpXp(next, first ? 30 : 10);
  });
}

export function recordMockExam(level: Cefr, score: number) {
  update((s0) => {
    const s = touchStreak(s0);
    return bumpXp(logEvent({ ...s, exams: [{ at: Date.now(), level, score, kind: "mock" as const }, ...s.exams].slice(0, 30) }, `Simulado ${level.replace("_", "-")}: ${score}%`), 25);
  });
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
    s = { ...s, exams: [{ at: Date.now(), level: lvl, score, kind: "final" as const }, ...s.exams].slice(0, 30) };
    if (!passed) return logEvent({ ...s, progress: { ...s.progress, [lvl]: p } }, `Exame ${lvl.replace("_", "-")}: ${score}%`);
    p.status = "PASSED";
    const nxt = nextLevel(lvl);
    const progress = { ...s.progress, [lvl]: p };
    if (nxt) progress[nxt] = { ...progress[nxt], status: "IN_PROGRESS" };
    out = { passed: true, next: nxt };
    s = logEvent({ ...s, progress, level: nxt ?? lvl, cards: nxt ? [...s.cards, ...seedCards(s.lang, nxt)] : s.cards }, nxt ? `Promovido para ${nxt}` : "C2 concluído");
    return bumpXp(s, 200);
  });
  return out;
}

export function resetAll() {
  save(initialState(loadPrefs().lang));
}

export function setTutor(lang: LangCode, id: string) {
  const p = loadPrefs();
  savePrefs({ ...p, tutors: { ...p.tutors, [lang]: id } });
}

/** The tutor for the language being studied (falls back to the first one while loading). */
export function useTutor(): Tutor {
  const p = usePrefs();
  const lang = p?.lang ?? "en";
  return tutorFor(lang, p?.tutors?.[lang]);
}

export function setDailyGoal(xp: number) {
  savePrefs({ ...loadPrefs(), dailyGoalXp: xp });
}

/* ───────────── study plan ───────────── */

function withStudy(s: LearnerState, fn: (st: StudyState) => StudyState): LearnerState {
  return { ...s, study: fn(s.study ?? emptyStudy()) };
}

export function setPlanConfig(config: PlanConfig) {
  update((s) => logEvent(withStudy(s, (st) => ({ ...st, config })), `Plano de estudos: ${config.minutes} min por dia`));
}

/** Marks a plan block as done (or not) on a date; doing anything keeps the streak. */
export function toggleStudyBlock(date: string, id: string) {
  update((s0) => {
    const st = s0.study ?? emptyStudy();
    const list = st.done[date] ?? [];
    const on = !list.includes(id);
    const done = { ...st.done, [date]: on ? [...list, id] : list.filter((x) => x !== id) };
    // Keep only the last 120 days of checkmarks.
    const keys = Object.keys(done).sort().slice(-120);
    const s = { ...s0, study: { ...st, done: Object.fromEntries(keys.map((k) => [k, done[k]])) } };
    return on && date === today() ? bumpXp(touchStreak(s), 5) : s;
  });
}

/** Marks a whole day of the plan as done, or clears it (weekly checklist). */
export function setStudyDay(date: string, ids: string[], on: boolean) {
  update((s0) => {
    const s = withStudy(s0, (st) => {
      const done = { ...st.done, [date]: on ? [...new Set([...(st.done[date] ?? []), ...ids])] : [] };
      return { ...st, done: Object.fromEntries(Object.keys(done).sort().slice(-120).map((k) => [k, done[k]])) };
    });
    return on && date === today() ? bumpXp(touchStreak(s), 5) : s;
  });
}

export function saveDiary(entry: DiaryEntry) {
  update((s) => {
    const next = withStudy(s, (st) => ({ ...st, diary: [entry, ...st.diary.filter((e) => e.date !== entry.date)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 400) }));
    return entry.date === today() && entry.minutes > 0 ? touchStreak(next) : next;
  });
}

export function saveWeeklyReview(week: string, worked: string, change: string) {
  update((s) => withStudy(s, (st) => ({ ...st, reviews: [{ week, worked, change }, ...st.reviews.filter((r) => r.week !== week)].slice(0, 104) })));
}

/* ───────────── mistake notebook ───────────── */

/** Called for every exercise answer: keeps wrong ones and moves due mistakes forward when right. */
export function recordAnswer(q: Question, ok: boolean, given: string) {
  const list = load().mistakes ?? [];
  const next = ok ? passMistake(list, mistakeId(q)) : addMistake(list, fromQuestion(q, given));
  if (next !== list) update((s) => ({ ...s, mistakes: next }));
}

/** Keeps the corrections made by the AI teacher. Returns how many were new to the notebook or repeated. */
export function recordCorrections(errors: { original: string; correction: string; topic: string; explain?: string }[]): number {
  const found = errors.map((e) => fromCorrection(e)).filter((m): m is Mistake => m !== null);
  if (found.length) update((s) => ({ ...s, mistakes: found.reduce(addMistake, s.mistakes ?? []) }));
  return found.length;
}

export function forgetMistake(id: string) {
  update((s) => ({ ...s, mistakes: dismissMistake(s.mistakes ?? [], id) }));
}
