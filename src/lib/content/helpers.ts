import type { Cefr } from "@/lib/curriculum";
import type { DialogueLine, Phrase, ThemeId, WritingPrompt } from "./types";

/** Compact row: [target, portuguese, level, theme, example?, examplePt?, romanization?] */
export type Row = [string, string, Cefr, ThemeId, string?, string?, string?];

export const rows = (list: Row[]): Phrase[] =>
  list.map(([t, pt, level, theme, ex, exPt, rom]) => ({ t, pt, level, theme, ex, exPt, rom }));

/** Compact dialogue line: [speaker, target, portuguese, romanization?] */
export type L = ["A" | "B", string, string, string?];
export const lines = (list: L[]): DialogueLine[] => list.map(([who, t, pt, rom]) => ({ who, t, pt, rom }));

/** Writing prompts are the same for every language (instructions in Portuguese). */
export const WRITING: WritingPrompt[] = [
  { level: "PRE_A1", prompt: "Escreva 3 frases se apresentando: nome, de onde você é e o que você faz." },
  { level: "PRE_A1", prompt: "Escreva o que tem na sua mesa agora (3 a 5 objetos)." },
  { level: "A1", prompt: "Descreva sua rotina de manhã em 4 frases, usando horários." },
  { level: "A1", prompt: "Escreva uma mensagem curta convidando um amigo para jantar no sábado." },
  { level: "A2", prompt: "Conte o que você fez no último fim de semana (5 frases no passado)." },
  { level: "A2", prompt: "Compare sua cidade com outra cidade que você conhece." },
  { level: "B1", prompt: "Dê sua opinião: trabalhar de casa é melhor que no escritório? Justifique." },
  { level: "B1", prompt: "Escreva um e-mail curto pedindo um dia de folga ao seu gestor." },
  { level: "B2", prompt: "Escreva um parágrafo argumentando a favor ou contra o uso de IA na escola." },
  { level: "C1", prompt: "Redija uma proposta formal de melhoria para a sua empresa, com problema, solução e impacto." },
];
