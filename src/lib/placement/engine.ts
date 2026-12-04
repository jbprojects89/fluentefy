/**
 * Adaptive placement engine.
 *
 * Ability (theta) lives on a 0–6 scale where each CEFR band takes one unit:
 * A1 = [0,1), A2 = [1,2), B1 = [2,3), B2 = [3,4), C1 = [4,5), C2 = [5,6].
 * An item written for a level has difficulty b at the middle of its band.
 *
 * We use a 3‑parameter logistic IRT model (guessing = 1/options) and an
 * expected‑a‑posteriori (EAP) estimate over a grid. After every answer the
 * next item is the unused one whose difficulty is closest to the current
 * estimate, rotating through skills so every skill gets measured.
 */
import { LEVELS, type Item, type Level, type Response, type Skill } from "./types";

const GRID: number[] = Array.from({ length: 121 }, (_, i) => -0.5 + i * 0.058333);
const DISCRIMINATION = 1.6;
const SKILL_ORDER: Skill[] = ["grammar", "vocabulary", "reading", "listening"];

export const MIN_ITEMS = 12;
export const MAX_ITEMS = 22;
export const TARGET_SE = 0.38;

export function levelIndex(level: Level): number {
  return LEVELS.indexOf(level);
}

export function difficulty(level: Level): number {
  return levelIndex(level) + 0.5;
}

export function thetaToLevel(theta: number): Level {
  const i = Math.min(5, Math.max(0, Math.floor(theta)));
  return LEVELS[i];
}

function pCorrect(theta: number, b: number, guess: number): number {
  return guess + (1 - guess) / (1 + Math.exp(-1.7 * DISCRIMINATION * (theta - b)));
}

/** Prior centred on the learner's self-assessment, wide enough to be overruled. */
function prior(theta: number, start: number): number {
  const sd = 1.6;
  return Math.exp(-0.5 * ((theta - start) / sd) ** 2);
}

export function estimate(
  responses: Pick<Response, "level" | "correct">[],
  start: number,
  guess = 0.25,
): { theta: number; se: number } {
  const post = GRID.map((t) => {
    let p = prior(t, start);
    for (const r of responses) {
      const pc = pCorrect(t, difficulty(r.level), guess);
      p *= r.correct ? pc : 1 - pc;
    }
    return p;
  });
  const total = post.reduce((a, b) => a + b, 0) || 1;
  const mean = GRID.reduce((acc, t, i) => acc + t * post[i], 0) / total;
  const variance = GRID.reduce((acc, t, i) => acc + (t - mean) ** 2 * post[i], 0) / total;
  const theta = Math.min(6, Math.max(0, mean));
  return { theta, se: Math.sqrt(variance) };
}

export function shouldStop(responses: Response[], se: number): boolean {
  if (responses.length >= MAX_ITEMS) return true;
  if (responses.length < MIN_ITEMS) return false;
  const skillsSeen = new Set(responses.map((r) => r.skill));
  return se <= TARGET_SE && skillsSeen.size === SKILL_ORDER.length;
}

export function nextItem(bank: Item[], responses: Response[], theta: number): Item | null {
  const used = new Set(responses.map((r) => r.itemId));
  const available = bank.filter((i) => !used.has(i.id));
  if (available.length === 0) return null;

  // Rotate skills so each one gets roughly equal coverage.
  const skill = SKILL_ORDER[responses.length % SKILL_ORDER.length];
  const pool = available.filter((i) => i.skill === skill);
  const candidates = pool.length > 0 ? pool : available;

  let best = candidates[0];
  let bestDist = Infinity;
  for (const item of candidates) {
    // Small random jitter so two learners don't get identical tests.
    const dist = Math.abs(difficulty(item.level) - theta) + Math.random() * 0.15;
    if (dist < bestDist) {
      best = item;
      bestDist = dist;
    }
  }
  return best;
}

export function skillBreakdown(responses: Response[], start: number) {
  const out: Partial<Record<Skill, { level: Level; theta: number; correct: number; total: number }>> = {};
  for (const skill of SKILL_ORDER) {
    const rs = responses.filter((r) => r.skill === skill);
    if (rs.length === 0) continue;
    const { theta } = estimate(rs, start);
    out[skill] = {
      level: thetaToLevel(theta),
      theta,
      correct: rs.filter((r) => r.correct).length,
      total: rs.length,
    };
  }
  return out;
}

/** Blend the objective estimate with the AI-graded writing level. */
export function combineWithWriting(theta: number, writingLevel: Level | undefined): number {
  if (!writingLevel) return theta;
  return 0.75 * theta + 0.25 * difficulty(writingLevel);
}
