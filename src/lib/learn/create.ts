/**
 * "Create and speak" round: a few real chunks go through listen → recall →
 * make it yours → tell it. Pure functions; the page keeps the state.
 */
import { CEFR, type Cefr } from "@/lib/curriculum";
import { levelIndex, normalize, pack, shuffle, type LangCode, type Phrase } from "@/lib/content";
import type { Card } from "./srs";

export const ROUND = 4;

export const bare = (t: string) => t.replace(/…|\.\.\./g, " ").replace(/\s+/g, " ").trim();

/** Chunks for a round: the learner's level first, then the nearest easier ones, never harder ones. */
export function pickChunks(lang: LangCode, level: Cefr, seed: string, count = ROUND): Phrase[] {
  const max = levelIndex(level);
  const all = pack(lang).phrases.filter((p) => bare(p.t));
  const upTo = all.filter((p) => levelIndex(p.level) <= max);
  const pool = shuffle(upTo.length >= count ? upTo : all, seed);
  // Stable sort: within a level the shuffled order stays.
  return pool.sort((a, b) => levelIndex(b.level) - levelIndex(a.level)).slice(0, count);
}

export function cardFor(cards: Card[], p: Phrase): Card | undefined {
  return cards.find((c) => normalize(c.front) === normalize(p.t));
}

export const TONES = ["normal", "com alegria", "com raiva", "com carinho", "com pressa", "com surpresa"] as const;

/** Three ways to say it, the neutral one first. */
export function tonesFor(seed: string): string[] {
  return [TONES[0], ...shuffle(TONES.slice(1), seed).slice(0, 2)];
}

/** Missions fit any chunk, from a greeting to an idiom: they ask for a use, not for a topic. */
const MISSIONS: Record<"basic" | "mid" | "high", string[]> = {
  basic: ["Escreva para uma pessoa que você conhece, com o nome dela.", "Escreva um mini diálogo: uma fala sua e a resposta.", "Continue a frase com algo verdadeiro da sua vida.", "Escreva onde você está e o que diria ali."],
  mid: ["Escreva uma mensagem de verdade para um amigo.", "Escreva um diálogo de quatro falas que aconteceu, ou quase, com você.", "Conte em duas frases quando isso teria sido útil na semana passada.", "Escreva a mesma ideia duas vezes: para um amigo e para o seu chefe."],
  high: ["Escreva um parágrafo com uma opinião sua.", "Escreva um diálogo em que alguém discorda de você com educação.", "Conte um problema que você resolveu, com começo, meio e fim.", "Escreva a mesma ideia em tom formal e em tom de brincadeira."],
};

const STORIES: Record<"basic" | "mid" | "high", string[]> = {
  basic: ["Quem é você e o que você gosta de fazer", "Como é a sua manhã", "A sua comida preferida", "A sua casa e quem mora com você"],
  mid: ["O melhor dia do seu último ano", "Uma viagem que deu errado", "Uma pessoa que mudou a sua vida", "O que você faria com uma semana livre"],
  high: ["Uma opinião sua que mudou com o tempo", "Uma decisão difícil no trabalho", "Um filme ou livro que você defende", "O que a sua cidade precisa mudar"],
};

const band = (level: Cefr) => (CEFR.indexOf(level) <= 1 ? "basic" : CEFR.indexOf(level) <= 3 ? "mid" : "high");

export const missionsFor = (level: Cefr, seed: string) => shuffle(MISSIONS[band(level)], seed);
export const storyFor = (level: Cefr, seed: string) => shuffle(STORIES[band(level)], seed)[0];

/** Seconds for the three tellings: same story, a little less time each round. */
export function tellingSeconds(level: Cefr): [number, number, number] {
  return band(level) === "basic" ? [40, 30, 20] : band(level) === "mid" ? [90, 70, 50] : [120, 90, 60];
}
