import { CEFR, type Cefr } from "@/lib/curriculum";
import type { LearnerState, LevelProgress, LevelStatus, Prefs } from "@/lib/learn/store";
import type { Card } from "@/lib/learn/srs";
import { mergeMistakes } from "@/lib/learn/mistakes";
import type { StudyState } from "@/lib/learn/studyplan";

/**
 * Merging two copies of the same document (one from this device, one from
 * the account). Nothing learned on either device is lost: lists are unioned,
 * counters keep the higher value, and settings come from the newer copy.
 */

const STATUS_RANK: Record<LevelStatus, number> = { LOCKED: 0, IN_PROGRESS: 1, EXAM_READY: 2, PASSED: 3 };

function unionBy<T>(a: T[], b: T[], key: (x: T) => string, prefer: (x: T, y: T) => T = (x) => x): T[] {
  const map = new Map<string, T>();
  for (const x of a) map.set(key(x), x);
  for (const y of b) {
    const k = key(y);
    const x = map.get(k);
    map.set(k, x ? prefer(x, y) : y);
  }
  return [...map.values()];
}

const maxNum = (x: number | null, y: number | null) => (x == null ? y : y == null ? x : Math.max(x, y));

function mergeProgress(n: LevelProgress, o: LevelProgress): LevelProgress {
  return {
    status: STATUS_RANK[o.status] > STATUS_RANK[n.status] ? o.status : n.status,
    activeWords: Math.max(n.activeWords, o.activeWords),
    writing: n.writing ?? o.writing,
    listening: n.listening ?? o.listening,
    clarity: n.clarity ?? o.clarity,
    speakingMinutes: Math.max(n.speakingMinutes, o.speakingMinutes),
    interactions: Math.max(n.interactions, o.interactions),
    examScore: maxNum(n.examScore, o.examScore),
  };
}

/** Study plan: settings from the newer copy, checkmarks, diary and reviews unioned. */
export function mergeStudy(newer?: StudyState, older?: StudyState): StudyState | undefined {
  if (!newer || !older) return newer ?? older;
  const done: Record<string, string[]> = { ...older.done };
  for (const [d, ids] of Object.entries(newer.done)) done[d] = [...new Set([...(done[d] ?? []), ...ids])];
  return {
    config: newer.config ?? older.config,
    done,
    diary: unionBy(older.diary, newer.diary, (e) => e.date, (_, y) => y).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 400),
    reviews: unionBy(older.reviews, newer.reviews, (r) => r.week, (_, y) => y).sort((a, b) => b.week.localeCompare(a.week)).slice(0, 104),
  };
}

/** `newer` is the copy changed most recently; `older` the other one. */
export function mergeLearner(newer: LearnerState, older: LearnerState): LearnerState {
  const cardPick = (x: Card, y: Card) => ((y.lastReviewedAt ?? 0) > (x.lastReviewedAt ?? 0) ? y : x);
  const progress = Object.fromEntries(CEFR.map((c) => [c, mergeProgress(newer.progress[c], older.progress?.[c] ?? newer.progress[c])])) as Record<Cefr, LevelProgress>;
  const level = CEFR.indexOf(older.level) > CEFR.indexOf(newer.level) ? older.level : newer.level;
  const plan =
    newer.plan.date === older.plan.date
      ? { date: newer.plan.date, done: [...new Set([...newer.plan.done, ...older.plan.done])] }
      : newer.plan.date > older.plan.date ? newer.plan : older.plan;
  return {
    ...newer,
    onboarded: newer.onboarded || older.onboarded,
    level,
    progress,
    streak: newer.lastStudyDate === older.lastStudyDate ? Math.max(newer.streak, older.streak) : (newer.lastStudyDate ?? "") >= (older.lastStudyDate ?? "") ? newer.streak : older.streak,
    longestStreak: Math.max(newer.longestStreak, older.longestStreak),
    lastStudyDate: (newer.lastStudyDate ?? "") >= (older.lastStudyDate ?? "") ? newer.lastStudyDate : older.lastStudyDate,
    cards: unionBy(newer.cards, older.cards, (c) => c.id, cardPick),
    reviewLog: unionBy(newer.reviewLog, older.reviewLog, (r) => `${r.at}|${r.cardId}`).sort((a, b) => a.at - b.at).slice(-2000),
    plan,
    chat: unionBy(newer.chat, older.chat, (m) => m.id).sort((a, b) => a.at - b.at).slice(-80),
    events: unionBy(newer.events, older.events, (e) => `${e.at}|${e.text}`).sort((a, b) => b.at - a.at).slice(0, 30),
    xp: Math.max(newer.xp, older.xp),
    skills: Object.fromEntries(Object.entries(newer.skills).map(([k, v]) => [k, v ?? older.skills[k as keyof typeof older.skills] ?? null])) as LearnerState["skills"],
    lessonsDone: [...new Set([...newer.lessonsDone, ...older.lessonsDone])],
    exams: unionBy(newer.exams, older.exams, (e) => `${e.at}|${e.kind}`).sort((a, b) => b.at - a.at).slice(0, 30),
    study: mergeStudy(newer.study, older.study),
    mistakes: mergeMistakes(newer.mistakes, older.mistakes),
  };
}

export function mergePrefs(newer: Prefs, older: Prefs): Prefs {
  const xpByDay = { ...older.xpByDay };
  for (const [d, v] of Object.entries(newer.xpByDay)) xpByDay[d] = Math.max(v, xpByDay[d] ?? 0);
  return { ...newer, started: [...new Set([...newer.started, ...older.started])], xpByDay, tutors: { ...older.tutors, ...newer.tutors } };
}

/** Merges one synced key. Placement results and unknown keys: the newer copy wins. */
export function mergeDoc(key: string, local: { data: unknown; at: number }, remote: { data: unknown; at: number }): unknown {
  const localNewer = local.at >= remote.at;
  const [n, o] = localNewer ? [local.data, remote.data] : [remote.data, local.data];
  try {
    if (key === "fluently.prefs.v1") return mergePrefs(n as Prefs, o as Prefs);
    if (key.startsWith("fluently.learner.")) return mergeLearner(n as LearnerState, o as LearnerState);
  } catch {
    /* shape mismatch: fall through to newer wins */
  }
  return n;
}
