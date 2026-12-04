import { BANK_EN } from "./bank-en";
import { BANK_ES } from "./bank-es";
import type { Lang, Level } from "./types";

export const BANKS = { en: BANK_EN, es: BANK_ES };

export const LANG_LABEL: Record<Lang, string> = { en: "Inglês", es: "Espanhol" };
export const TTS_LANG: Record<Lang, string> = { en: "en-US", es: "es-ES" };

/** Self-assessment shown before the test; sets the starting point (theta). */
export const SELF_LEVELS = [
  { id: "zero", label: "Nunca estudei", hint: "Começo do zero", start: 0.4 },
  { id: "basic", label: "Sei o básico", hint: "Frases simples, me apresento", start: 1.3 },
  { id: "mid", label: "Me viro bem", hint: "Converso sobre o dia a dia", start: 2.5 },
  { id: "adv", label: "Avançado", hint: "Trabalho, filmes, leituras", start: 3.8 },
] as const;

/** Writing / speaking task, chosen from the objective estimate. */
export function writingTask(lang: Lang, level: Level): string {
  const en: Record<string, string> = {
    low: "Introduce yourself: your name, where you live, your job or studies, and what you like doing on weekends. (3–5 sentences)",
    mid: "Describe a trip or an experience you remember well. What happened, and how did you feel? (5–8 sentences)",
    high: "Some people say remote work makes us more productive; others say it harms teamwork. What do you think? Give reasons and examples. (8–12 sentences)",
  };
  const es: Record<string, string> = {
    low: "Preséntate: tu nombre, dónde vives, tu trabajo o estudios y qué te gusta hacer los fines de semana. (3–5 frases)",
    mid: "Describe un viaje o una experiencia que recuerdes bien. ¿Qué pasó y cómo te sentiste? (5–8 frases)",
    high: "Hay quien dice que el teletrabajo nos hace más productivos y quien cree que perjudica el trabajo en equipo. ¿Qué opinas? Da razones y ejemplos. (8–12 frases)",
  };
  const band = level === "A1" || level === "A2" ? "low" : level === "B1" ? "mid" : "high";
  return (lang === "en" ? en : es)[band];
}
