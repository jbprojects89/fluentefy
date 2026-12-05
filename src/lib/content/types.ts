import type { Cefr } from "@/lib/curriculum";

export const LANG_CODES = ["en", "es", "fr", "it", "de", "ja", "ko", "zh"] as const;
export type LangCode = (typeof LANG_CODES)[number];

export const THEMES = [
  { id: "greetings", label: "Cumprimentos", icon: "👋" },
  { id: "intro", label: "Apresentação", icon: "🙋" },
  { id: "numbers", label: "Números e horas", icon: "🕒" },
  { id: "food", label: "Comida e restaurante", icon: "🍽️" },
  { id: "travel", label: "Viagem e direções", icon: "✈️" },
  { id: "shopping", label: "Compras", icon: "🛍️" },
  { id: "routine", label: "Rotina", icon: "🏠" },
  { id: "work", label: "Trabalho e carreira", icon: "💼" },
  { id: "health", label: "Saúde e emergências", icon: "🩺" },
  { id: "social", label: "Opiniões e vida social", icon: "💬" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];

/** A real-life chunk. `t` is in the target language, `pt` in Portuguese. */
export interface Phrase {
  t: string;
  pt: string;
  /** Romanization for non-Latin scripts (romaji, romaja, pinyin). */
  rom?: string;
  level: Cefr;
  theme: ThemeId;
  /** Example sentence in the target language that contains the chunk. */
  ex?: string;
  exPt?: string;
}

export interface DialogueLine {
  who: "A" | "B";
  t: string;
  pt: string;
  rom?: string;
}

export interface Dialogue {
  id: string;
  title: string;
  level: Cefr;
  theme: ThemeId;
  setting: string;
  speakers: { A: string; B: string };
  lines: DialogueLine[];
}

export interface ReadingQ {
  q: string; // Portuguese
  options: string[];
  answer: number;
}

export interface Reading {
  id: string;
  title: string;
  level: Cefr;
  text: string;
  rom?: string;
  glossary: { t: string; pt: string }[];
  questions: ReadingQ[];
}

/** Grammar question: `prompt` has a ___ gap. */
export interface GrammarQ {
  prompt: string;
  options: string[];
  answer: number;
  explain: string; // Portuguese
  level: Cefr;
  topic: string;
}

export interface PronItem {
  title: string;
  tip: string; // Portuguese
  /** Words or short phrases to listen and repeat. Pairs are shown side by side. */
  pairs: [string, string][];
}

export interface WritingPrompt {
  level: Cefr;
  prompt: string; // Portuguese instruction
  mustUse?: string[];
}

export interface LangPack {
  code: LangCode;
  phrases: Phrase[];
  dialogues: Dialogue[];
  readings: Reading[];
  grammar: GrammarQ[];
  pronunciation: PronItem[];
  writing: WritingPrompt[];
}
