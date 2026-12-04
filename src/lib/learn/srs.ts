/**
 * Spaced repetition (SM-2 adapted) with retention monitoring.
 * Target retention ≥ 85%: when measured retention drops below target the
 * intervals shrink and fewer new cards are introduced; above 92% they grow.
 */
export interface Card {
  id: string;
  front: string;
  back: string;
  example?: string;
  ipa?: string;
  cefr: string;
  origin: "SEED" | "WHATSAPP" | "INGEST" | "MANUAL" | "LESSON";
  ease: number;
  interval: number; // days
  reps: number;
  lapses: number;
  due: number; // epoch ms
  createdAt: number;
  lastReviewedAt?: number;
}

export type Grade = 0 | 1 | 2 | 3; // errei, difícil, bom, fácil

export interface ReviewLog {
  at: number;
  cardId: string;
  grade: Grade;
  /** true when the card was a mature/learned recall (interval ≥ 1 day before review). */
  mature: boolean;
}

export const TARGET_RETENTION = 0.85;
const DAY = 86_400_000;

export function newCard(partial: Pick<Card, "front" | "back" | "cefr" | "origin"> & Partial<Card>, now = Date.now()): Card {
  return {
    id: partial.id ?? `${partial.origin}-${partial.front.toLowerCase().replace(/\W+/g, "-")}`,
    example: partial.example,
    ipa: partial.ipa,
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: now,
    createdAt: now,
    ...partial,
  };
}

/** Measured retention over the last 30 days of reviews (recall of already-learned cards). */
export function retention(log: ReviewLog[], now = Date.now()): { rate: number | null; reviews: number } {
  const recent = log.filter((l) => l.at > now - 30 * DAY && l.mature);
  if (recent.length < 10) return { rate: null, reviews: recent.length };
  return { rate: recent.filter((l) => l.grade >= 2).length / recent.length, reviews: recent.length };
}

export function intervalModifier(rate: number | null): number {
  if (rate === null) return 1;
  if (rate < TARGET_RETENTION) return Math.max(0.6, 1 - (TARGET_RETENTION - rate) * 2);
  if (rate > 0.92) return 1.1;
  return 1;
}

export function newCardsPerDay(rate: number | null): number {
  if (rate === null) return 10;
  if (rate < 0.8) return 3;
  if (rate < TARGET_RETENTION) return 6;
  return 12;
}

export function review(card: Card, grade: Grade, modifier = 1, now = Date.now()): Card {
  let { ease, interval, reps, lapses } = card;
  if (grade === 0) {
    reps = 0;
    lapses += 1;
    interval = 0; // volta hoje, daqui a 10 min
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) interval = grade === 3 ? 3 : 1;
    else if (reps === 2) interval = grade === 1 ? 3 : 6;
    else interval = Math.round(interval * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
    interval = Math.max(1, Math.round(interval * modifier));
    ease = Math.max(1.3, ease + (grade === 3 ? 0.15 : grade === 1 ? -0.15 : 0));
  }
  const due = interval === 0 ? now + 10 * 60_000 : now + interval * DAY;
  return { ...card, ease: Math.round(ease * 100) / 100, interval, reps, lapses, due, lastReviewedAt: now };
}

export function dueCards(cards: Card[], log: ReviewLog[], now = Date.now()): Card[] {
  const { rate } = retention(log, now);
  const today = new Date(now).toDateString();
  const introducedToday = new Set(
    log.filter((l) => new Date(l.at).toDateString() === today && !l.mature).map((l) => l.cardId),
  ).size;
  const learning = cards.filter((c) => c.reps > 0 || c.lapses > 0).filter((c) => c.due <= now);
  const fresh = cards
    .filter((c) => c.reps === 0 && c.lapses === 0)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, Math.max(0, newCardsPerDay(rate) - introducedToday));
  return [...learning.sort((a, b) => a.due - b.due), ...fresh];
}

/** Cards counted as "active vocabulary": recalled correctly at least twice. */
export function isActiveWord(card: Card): boolean {
  return card.reps >= 2;
}
