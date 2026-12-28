/**
 * Mistake notebook: every wrong answer (exercises, mock exams, chat, writing,
 * free speaking) is kept, grouped by topic and asked again on a growing
 * schedule until the learner gets it right on several different days.
 * Pure functions only: the store keeps the state, pages render it.
 */
import type { RULE_TAGS } from "@/lib/ai/contracts";
import { SKILL_LABEL, normalize, shuffle, type LangCode, type Question } from "@/lib/content";
import { LANG_BY_CODE } from "@/lib/content/languages";

const DAY = 86_400_000;
/** Days until the next check after the 1st, 2nd and 3rd correct answer; the 4th masters it. */
export const STEPS = [1, 3, 7] as const;
export const MASTERED = STEPS.length + 1;
const RETRY = 10 * 60_000;
const MAX = 250;

export interface Mistake {
  id: string;
  source: "quiz" | "tutor";
  topic: string;
  /** What the learner wrote or picked, in its sentence when there is one. */
  original: string;
  correction: string;
  explain?: string;
  /** Portuguese prompt, when the correction alone is not self-explanatory. */
  prompt?: string;
  /** The exact exercise to ask again (quiz mistakes only). */
  question?: Question;
  /** Times the learner got this wrong. */
  count: number;
  /** Correct answers in a row, 0..MASTERED. */
  stage: number;
  due: number;
  createdAt: number;
  /** Last change, used to merge two devices. */
  at: number;
  /** Removed by the learner; kept so another device does not bring it back. */
  dismissed?: boolean;
}

type RuleTag = (typeof RULE_TAGS)[number];

export const RULE_LABEL: Record<RuleTag, string> = {
  verb_tense: "tempos verbais", subject_verb_agreement: "concordância verbal", article: "artigos", preposition: "preposições",
  word_order: "ordem das palavras", plural: "plural", pronoun: "pronomes", modal: "modais", conditional: "condicionais",
  passive: "voz passiva", phrasal_verb: "phrasal verbs", collocation: "collocations", false_friend: "falsos cognatos",
  literal_translation: "tradução ao pé da letra", register: "formal e informal", spelling: "ortografia", punctuation: "pontuação",
  pronunciation: "pronúncia", idiom: "expressões", style: "estilo", gender_agreement: "concordância de gênero",
  conjugation: "conjugação", case: "casos", particle: "partículas", tone: "tons", script: "escrita",
};

const GAP = /_{2,}|＿+/;

/** The mistake a question belongs to. */
export function mistakeId(q: Question): string {
  if (q.mistakeId) return q.mistakeId;
  const answer = q.kind === "choice" ? q.options[q.answer] : q.answer;
  return `q:${q.kind}:${normalize(q.prompt)}:${normalize(answer)}`;
}

export function fromQuestion(q: Question, given: string, now = Date.now()): Mistake {
  const answer = q.kind === "choice" ? q.options[q.answer] : q.answer;
  const gap = GAP.test(q.prompt);
  // "—" is the option for "no word here" (zero article).
  const fill = (w: string) => {
    if (!gap || !w) return w;
    const text = w === "—" ? q.prompt.replace(GAP, "").replace(/\s+/g, " ").trim() : q.prompt.replace(GAP, w);
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  return {
    id: mistakeId(q), source: "quiz", topic: q.topic ?? SKILL_LABEL[q.skill], original: fill(given), correction: fill(answer),
    explain: q.explain, prompt: gap ? undefined : q.prompt, question: q, count: 1, stage: 0, due: now, createdAt: now, at: now,
  };
}

/** A correction made by the AI teacher. Null when only case, accents or punctuation differ: there is nothing to retrain. */
export function fromCorrection(e: { original: string; correction: string; topic: string; explain?: string }, now = Date.now()): Mistake | null {
  const original = e.original.trim();
  const correction = e.correction.trim();
  const [a, b] = [normalize(original), normalize(correction)];
  if (!a || !b || a === b) return null;
  return { id: `t:${a}>${b}`, source: "tutor", topic: e.topic, original, correction, explain: e.explain, count: 1, stage: 0, due: now, createdAt: now, at: now };
}

/** Adds a mistake, or counts it again (back to the first step) when it is already in the notebook. */
export function addMistake(list: Mistake[], m: Mistake): Mistake[] {
  const old = list.find((x) => x.id === m.id);
  if (!old) return prune([m, ...list]);
  const again: Mistake = { ...old, ...m, createdAt: old.createdAt, count: old.count + 1, stage: 0, due: m.at + RETRY, dismissed: undefined };
  return [again, ...list.filter((x) => x.id !== m.id)];
}

/** A correct answer moves a due mistake one step forward. Same list when there is nothing to do. */
export function passMistake(list: Mistake[], id: string, now = Date.now()): Mistake[] {
  const m = list.find((x) => x.id === id);
  if (!m || !isOpen(m) || m.due > now) return list;
  const stage = m.stage + 1;
  const due = now + (STEPS[stage - 1] ?? 0) * DAY;
  return list.map((x) => (x.id === id ? { ...m, stage, due, at: now } : x));
}

export function dismissMistake(list: Mistake[], id: string, now = Date.now()): Mistake[] {
  return list.map((x) => (x.id === id ? { ...x, dismissed: true, at: now } : x));
}

/** Keeps the notebook small: closed entries leave first, then the oldest ones. */
export function prune(list: Mistake[]): Mistake[] {
  if (list.length <= MAX) return list;
  const rank = (m: Mistake) => (isOpen(m) ? 0 : 1);
  const keep = new Set([...list].sort((a, b) => rank(a) - rank(b) || b.at - a.at).slice(0, MAX).map((m) => m.id));
  return list.filter((m) => keep.has(m.id));
}

export const isOpen = (m: Mistake) => !m.dismissed && m.stage < MASTERED;
export const isMastered = (m: Mistake) => !m.dismissed && m.stage >= MASTERED;

/** Ready to train now, the most repeated first. */
export function dueMistakes(list: Mistake[] | undefined, now: number): Mistake[] {
  return (list ?? []).filter((m) => isOpen(m) && m.due <= now).sort((a, b) => b.count - a.count || a.due - b.due);
}

/** Open mistakes grouped by topic, the heaviest first. */
export function patterns(list: Mistake[] | undefined): { topic: string; errors: number; items: number }[] {
  const by = new Map<string, { topic: string; errors: number; items: number }>();
  for (const m of (list ?? []).filter(isOpen)) {
    const p = by.get(m.topic) ?? { topic: m.topic, errors: 0, items: 0 };
    p.errors += m.count;
    p.items += 1;
    by.set(m.topic, p);
  }
  return [...by.values()].sort((a, b) => b.errors - a.errors || a.topic.localeCompare(b.topic, "pt-BR"));
}

/** Turns a mistake into an exercise: the same question, or fixing the learner's own sentence. */
export function toQuestion(m: Mistake, lang: LangCode): Question {
  if (m.question) return { ...m.question, mistakeId: m.id };
  const base = { id: m.id, mistakeId: m.id, level: "A1" as const, skill: "writing" as const, topic: m.topic, explain: m.explain, audio: m.correction };
  const words = m.correction.split(/\s+/).filter(Boolean);
  if (LANG_BY_CODE[lang].script === "cjk" || words.length > 14) {
    const options = shuffle([m.correction, m.original], m.id);
    return { ...base, kind: "choice", prompt: "Qual é a forma certa?", options, answer: options.indexOf(m.correction) };
  }
  if (words.length > 6) return { ...base, kind: "order", prompt: `Monte a versão certa de: “${m.original}”`, words: shuffle(words, m.id), answer: m.correction };
  return { ...base, kind: "type", prompt: `Reescreva do jeito certo: “${m.original}”`, answer: m.correction };
}

/** What the AI teacher should remember: the learner's most repeated open grammar and writing mistakes. */
export function tutorFocus(list: Mistake[] | undefined, n = 5): { original: string; correction: string; topic: string }[] {
  return (list ?? [])
    .filter((m) => isOpen(m) && m.original && (m.source === "tutor" || m.question?.skill === "grammar"))
    .sort((a, b) => b.count - a.count || b.at - a.at)
    .slice(0, n)
    .map((m) => ({ original: m.original.slice(0, 200), correction: m.correction.slice(0, 200), topic: m.topic.slice(0, 60) }));
}

export function mergeMistakes(newer?: Mistake[], older?: Mistake[]): Mistake[] | undefined {
  if (!newer || !older) return newer ?? older;
  const map = new Map(older.map((m) => [m.id, m]));
  for (const m of newer) {
    const o = map.get(m.id);
    map.set(m.id, !o ? m : { ...(o.at > m.at ? o : m), count: Math.max(o.count, m.count), createdAt: Math.min(o.createdAt, m.createdAt) });
  }
  return prune([...map.values()].sort((a, b) => b.at - a.at));
}
