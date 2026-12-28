import { CEFR, type Cefr } from "@/lib/curriculum";
import { en } from "./packs/en";
import { es } from "./packs/es";
import { fr } from "./packs/fr";
import { it } from "./packs/it";
import { de } from "./packs/de";
import { ja } from "./packs/ja";
import { ko } from "./packs/ko";
import { zh } from "./packs/zh";
import { LANG_BY_CODE } from "./languages";
import type { Dialogue, LangCode, LangPack, Phrase, ThemeId } from "./types";
import { EN_SCENES, ES_SCENES, FR_SCENES, IT_SCENES, DE_SCENES } from "./scenes/latin";
import { JA_SCENES, KO_SCENES, ZH_SCENES } from "./scenes/cjk";
import { EXTRA_BANK } from "./bank";

export * from "./types";
export { LANGS, LANG_BY_CODE, EXAM_BY_LEVEL } from "./languages";

/** Adds the scenes that complete every unit (see ./scenes) to a language pack. */
const withScenes = (p: LangPack, extra: Dialogue[]): LangPack => ({ ...p, dialogues: [...p.dialogues, ...extra] });

export const PACKS: Record<LangCode, LangPack> = {
  en: withScenes(en, EN_SCENES),
  es: withScenes(es, ES_SCENES),
  fr: withScenes(fr, FR_SCENES),
  it: withScenes(it, IT_SCENES),
  de: withScenes(de, DE_SCENES),
  ja: withScenes(ja, JA_SCENES),
  ko: withScenes(ko, KO_SCENES),
  zh: withScenes(zh, ZH_SCENES),
};

export const pack = (code: LangCode): LangPack => PACKS[code];

export type Skill = "vocab" | "listening" | "reading" | "writing" | "grammar" | "pronunciation" | "speaking";

export const SKILL_LABEL: Record<Skill, string> = {
  vocab: "Vocabulário",
  grammar: "Gramática",
  listening: "Listening",
  pronunciation: "Pronúncia",
  speaking: "Fala",
  reading: "Reading",
  writing: "Writing",
};

interface QBase {
  id: string;
  skill: Skill;
  level: Cefr;
  prompt: string;
  audio?: string;
  theme?: ThemeId;
  /** Grammar point or sub-area, such as "phrasal verbs" or "pares mínimos". */
  topic?: string;
  /** Short explanation shown after answering (Portuguese). */
  explain?: string;
  /** Set when the question retrains an entry of the mistake notebook. */
  mistakeId?: string;
}

export type Question =
  | (QBase & { kind: "choice"; targetPrompt?: boolean; context?: string; options: string[]; answer: number })
  | (QBase & { kind: "type"; answer: string })
  | (QBase & { kind: "order"; words: string[]; answer: string })
  /**
   * Said aloud and checked by speech recognition. With `free`, any answer of at
   * least `minWords` words counts and `answer` is a model answer; otherwise the
   * learner must say `answer` (word match ≥ 70%).
   */
  | (QBase & { kind: "speak"; answer: string; free?: boolean; minWords?: number; pt?: string });

/* ───────── deterministic helpers ───────── */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: string) {
  let x = hash(seed) || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

export function shuffle<T>(arr: T[], seed: string): T[] {
  const r = rng(seed);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Builds 4 options with the right one at a seeded position. */
function choices(right: string, pool: string[], seed: string): { options: string[]; answer: number } {
  const wrong = shuffle(pool.filter((p) => p !== right), seed).slice(0, 3);
  const options = shuffle([right, ...wrong], seed + "o");
  return { options, answer: options.indexOf(right) };
}

const isCjk = (code: LangCode) => LANG_BY_CODE[code].script === "cjk";
const words = (s: string) => s.replace(/[¿¡]/g, "").split(/\s+/).filter(Boolean);
const bare = (w: string) => w.replace(/[.,!?;:"«»…]/g, "");

/** Normalizes text for lenient typed-answer checks (case, accents, punctuation). */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.,!?;:¿¡"'’«»…。、？！，]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* ───────── question bank ───────── */

const cache = new Map<LangCode, Question[]>();

/** The full question bank for a language, generated from its phrases, grammar and readings. */
export function questionBank(code: LangCode): Question[] {
  const hit = cache.get(code);
  if (hit) return hit;
  const p = pack(code);
  const cjk = isCjk(code);
  const out: Question[] = [];
  const allPt = p.phrases.map((x) => x.pt);
  const allT = p.phrases.map((x) => x.t);

  p.phrases.forEach((ph, i) => {
    const id = `${code}-${i}`;
    const base = { level: ph.level, theme: ph.theme };
    out.push({ id: `${id}-m`, kind: "choice", skill: "vocab", prompt: ph.t, targetPrompt: true, audio: ph.t, ...choices(ph.pt, allPt, id + "m"), ...base });
    out.push({ id: `${id}-p`, kind: "choice", skill: "vocab", prompt: `Como se diz: “${ph.pt}”?`, ...choices(ph.t, allT, id + "p"), ...base });
    out.push({ id: `${id}-l`, kind: "choice", skill: "listening", prompt: "Ouça e escolha o que foi dito", audio: ph.ex ?? ph.t, ...choices(ph.ex ?? ph.t, p.phrases.map((x) => x.ex ?? x.t), id + "l"), ...base });
    if (!cjk) out.push({ id: `${id}-t`, kind: "type", skill: "writing", prompt: `Escreva em ${LANG_BY_CODE[code].name.toLowerCase()}: “${ph.pt}”`, answer: ph.t.replace(/…/g, "").trim(), audio: ph.t, ...base });

    if (ph.ex && !cjk) {
      const exWords = words(ph.ex);
      const key = words(ph.t).map(bare).filter((w) => w.length > 2 && exWords.some((e) => bare(e) === w)).sort((a, b) => b.length - a.length)[0];
      if (key) {
        const pool = Array.from(new Set(p.phrases.flatMap((x) => words(x.t).map(bare)).filter((w) => w.length > 2)));
        const gapped = exWords.map((w) => (bare(w) === key ? w.replace(key, "____") : w)).join(" ");
        out.push({ id: `${id}-c`, kind: "choice", skill: "grammar", prompt: gapped, targetPrompt: true, context: ph.exPt, ...choices(key, pool, id + "c"), ...base });
      }
      if (exWords.length >= 3 && exWords.length <= 9) {
        out.push({ id: `${id}-o`, kind: "order", skill: "writing", prompt: ph.exPt ?? ph.pt, words: shuffle(exWords, id + "w"), answer: ph.ex, ...base });
      }
    }
    if (ph.ex && cjk && ph.ex.includes(ph.t.replace(/…/g, ""))) {
      const chunk = ph.t.replace(/…/g, "");
      out.push({ id: `${id}-c`, kind: "choice", skill: "grammar", prompt: ph.ex.replace(chunk, "＿＿"), targetPrompt: true, context: ph.exPt, ...choices(chunk, allT.map((t) => t.replace(/…/g, "")), id + "c"), ...base });
    }
  });

  p.grammar.forEach((g, i) => {
    out.push({ id: `${code}-g${i}`, kind: "choice", skill: "grammar", level: g.level, topic: g.topic, prompt: g.prompt, targetPrompt: true, options: g.options, answer: g.answer, explain: g.explain });
  });

  p.readings.forEach((r) => {
    r.questions.forEach((q, i) => {
      out.push({ id: `${r.id}-q${i}`, kind: "choice", skill: "reading", level: r.level, prompt: q.q, context: r.text, options: q.options, answer: q.answer });
    });
  });

  p.dialogues.forEach((d) => {
    const pool = p.dialogues.flatMap((x) => x.lines.map((l) => l.pt));
    d.lines.forEach((l, i) => {
      out.push({ id: `${d.id}-d${i}`, kind: "choice", skill: "listening", level: d.level, theme: d.theme, prompt: "Ouça a fala e escolha a tradução", audio: l.t, ...choices(l.pt, pool, `${d.id}${i}`) });
    });
  });

  // Pronunciation from the pack: read each word of the "difficult sounds" drills aloud.
  p.pronunciation.forEach((pr, i) => {
    const seen = new Set<string>();
    pr.pairs.flat().forEach((w, j) => {
      if (seen.has(w)) return;
      seen.add(w);
      out.push({ id: `${code}-pr${i}-${j}`, kind: "speak", skill: "pronunciation", level: "A1", topic: pr.title, prompt: "Leia em voz alta", answer: w, audio: w, explain: pr.tip });
    });
  });

  // Speaking from the pack: say each chunk from its Portuguese meaning.
  p.phrases.forEach((ph, i) => {
    out.push({ id: `${code}-${i}-s`, kind: "speak", skill: "speaking", level: ph.level, theme: ph.theme, topic: "traduzir falando", prompt: `Diga em ${LANG_BY_CODE[code].name.toLowerCase()}: “${ph.pt}”`, answer: ph.t.replace(/…/g, "").trim(), audio: ph.t, pt: ph.pt });
  });

  // Hand-written bank (grammar points, false friends, minimal pairs, word stress, dictation, free answers).
  (EXTRA_BANK[code] ?? []).forEach((q, i) => out.push({ ...q, id: `${code}-x${i}` } as Question));

  cache.set(code, out);
  return out;
}

export function levelIndex(l: Cefr) {
  return CEFR.indexOf(l);
}

/** Questions at or below a level, optionally filtered by skill or theme. */
export function pickQuestions(code: LangCode, opts: { level?: Cefr; skill?: Skill; theme?: ThemeId; count: number; seed: string; exactLevel?: boolean; speak?: boolean }): Question[] {
  const max = opts.level ? levelIndex(opts.level) : 6;
  // Spoken answers need a microphone: only when asked for, or when the skill is spoken.
  const speakOk = opts.speak ?? (opts.skill === "speaking" || opts.skill === "pronunciation");
  const pool = questionBank(code).filter(
    (q) =>
      (speakOk || q.kind !== "speak") &&
      (opts.exactLevel ? levelIndex(q.level) === max : levelIndex(q.level) <= Math.max(max, 1)) &&
      (!opts.skill || q.skill === opts.skill) &&
      (!opts.theme || q.theme === opts.theme),
  );
  return shuffle(pool, opts.seed).slice(0, opts.count);
}

/** Course units: one per theme, ordered by the lowest level of its phrases. */
export interface Unit {
  theme: ThemeId;
  level: Cefr;
  phrases: Phrase[];
}

export function units(code: LangCode): Unit[] {
  const p = pack(code);
  const by = new Map<ThemeId, Phrase[]>();
  for (const ph of p.phrases) by.set(ph.theme, [...(by.get(ph.theme) ?? []), ph]);
  return Array.from(by.entries())
    .map(([theme, phrases]) => ({ theme, phrases, level: phrases.map((x) => x.level).sort((a, b) => levelIndex(a) - levelIndex(b))[0] }))
    .sort((a, b) => levelIndex(a.level) - levelIndex(b.level));
}

export function bankStats() {
  const langs = Object.keys(PACKS) as LangCode[];
  return {
    languages: langs.length,
    phrases: langs.reduce((n, c) => n + PACKS[c].phrases.length, 0),
    questions: langs.reduce((n, c) => n + questionBank(c).length, 0),
    dialogues: langs.reduce((n, c) => n + PACKS[c].dialogues.length, 0),
    readings: langs.reduce((n, c) => n + PACKS[c].readings.length, 0),
  };
}
