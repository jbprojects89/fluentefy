export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof LEVELS)[number];

export type Lang = "en" | "es";

export type Skill = "vocabulary" | "grammar" | "reading" | "listening";

export const SKILL_LABEL: Record<Skill, string> = {
  vocabulary: "Vocabulário",
  grammar: "Gramática",
  reading: "Leitura",
  listening: "Compreensão auditiva",
};

export interface Item {
  id: string;
  lang: Lang;
  skill: Skill;
  level: Level;
  /** Instruction or question shown to the learner. */
  prompt: string;
  /** Text to read (reading items). */
  passage?: string;
  /** Text spoken with text-to-speech (listening items). */
  audio?: string;
  options: string[];
  answer: number;
  /** Short tutor explanation in Portuguese, shown in the review. */
  why: string;
}

export interface Response {
  itemId: string;
  skill: Skill;
  level: Level;
  chosen: number;
  correct: boolean;
  ms: number;
}

export interface WritingFeedback {
  level: Level;
  score: number; // 0..100
  summary: string;
  corrections: { original: string; corrected: string; explanation: string }[];
  strengths: string[];
  improve: string[];
}

export interface PlacementResult {
  lang: Lang;
  level: Level;
  theta: number;
  se: number;
  bySkill: Partial<Record<Skill | "writing", { level: Level; theta: number; correct: number; total: number }>>;
  writing?: WritingFeedback;
  answered: number;
  finishedAt: string;
}
