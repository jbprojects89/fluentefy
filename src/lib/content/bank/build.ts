/**
 * Small builders for the hand-written question bank. Each returns a question
 * without an id; the bank assigns ids by position (see ../index.ts).
 */
import type { Cefr } from "@/lib/curriculum";
import type { Question } from "../index";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type Draft = DistributiveOmit<Question, "id">;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Deterministic order so the right answer is not always first. */
function mix(options: string[], answer: number, seed: string): { options: string[]; answer: number } {
  const right = options[answer];
  const keyed = options.map((o) => ({ o, k: hash(seed + o) }));
  keyed.sort((a, b) => a.k - b.k);
  const out = keyed.map((x) => x.o);
  return { options: out, answer: out.indexOf(right) };
}

/** Multiple choice with a ___ gap or a direct question. The first option is the right one. */
export const mc = (level: Cefr, topic: string, prompt: string, options: string[], explain: string, skill: Question["skill"] = "grammar"): Draft => ({
  kind: "choice", skill, level, topic, prompt, targetPrompt: true, explain, ...mix(options, 0, prompt),
});

/** Multiple choice with a Portuguese prompt (meaning, usage). The first option is the right one. */
export const ask = (level: Cefr, topic: string, prompt: string, options: string[], explain: string, skill: Question["skill"] = "vocab"): Draft => ({
  kind: "choice", skill, level, topic, prompt, explain, ...mix(options, 0, prompt),
});

/** Dictation: listen and type exactly what was said. */
export const dictation = (level: Cefr, text: string, pt: string): Draft => ({
  kind: "type", skill: "listening", level, topic: "ditado", prompt: "Ouça e escreva exatamente o que foi dito", audio: text, answer: text, explain: `Tradução: ${pt}`,
});

/** Listening comprehension: hear a short line, answer a question about it. First option is right. */
export const hear = (level: Cefr, audio: string, prompt: string, options: string[], explain?: string): Draft => ({
  kind: "choice", skill: "listening", level, topic: "compreensão", prompt, audio, explain, ...mix(options, 0, audio + prompt),
});

/** Minimal pair: the app says `said`; the learner picks between it and `other`. */
export const pair = (level: Cefr, topic: string, said: string, other: string, tip: string): Draft => ({
  kind: "choice", skill: "pronunciation", level, topic, prompt: "Qual palavra você ouviu?", audio: said, explain: tip, ...mix([said, other], 0, said + other),
});

/** Word stress: options are the word split in syllables with the strong one in CAPS. First option is right. */
export const stress = (level: Cefr, word: string, options: string[], tip: string): Draft => ({
  kind: "choice", skill: "pronunciation", level, topic: "sílaba tônica", prompt: `Onde fica a sílaba forte de “${word}”?`, audio: word, explain: tip, ...mix(options, 0, word),
});

/** Sound question about one word (like the -ed ending). First option is right. */
export const sound = (level: Cefr, topic: string, word: string, prompt: string, options: string[], tip: string): Draft => ({
  kind: "choice", skill: "pronunciation", level, topic, prompt, audio: word, explain: tip, ...mix(options, 0, word + prompt),
});

/** Read aloud and get scored against the text. */
export const readAloud = (level: Cefr, topic: string, text: string, tip: string): Draft => ({
  kind: "speak", skill: "pronunciation", level, topic, prompt: "Leia em voz alta", answer: text, audio: text, explain: tip,
});

/** Say a Portuguese sentence in the target language. */
export const sayIt = (level: Cefr, langName: string, pt: string, answer: string): Draft => ({
  kind: "speak", skill: "speaking", level, topic: "traduzir falando", prompt: `Diga em ${langName}: “${pt}”`, answer, audio: answer, pt,
});

/** Listen to a question and answer freely, out loud, in a full sentence. `model` is a sample answer. */
export const respond = (level: Cefr, question: string, model: string, hint: string, minWords = 4): Draft => ({
  kind: "speak", skill: "speaking", level, topic: "responder em voz alta", prompt: question, audio: question, answer: model, free: true, minWords, explain: hint,
});

/** A short text with comprehension questions (Portuguese). In each question the first option is right. */
export const reading = (level: Cefr, title: string, text: string, qs: [string, string[]][]): Draft[] =>
  qs.map(([q, options]) => ({ kind: "choice" as const, skill: "reading" as const, level, topic: `leitura: ${title}`, prompt: q, context: text, ...mix(options, 0, title + q) }));
