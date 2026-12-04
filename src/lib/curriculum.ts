/**
 * CEFR curriculum, Pre-A1 → C2, with the quantitative milestones that must be
 * met before the final exam unlocks. Single source of truth for the app, the
 * SQL seed (supabase/migrations) and the AI tutor guidelines.
 */
export const CEFR = ["PRE_A1", "A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Cefr = (typeof CEFR)[number];

export const CEFR_LABEL: Record<Cefr, string> = {
  PRE_A1: "Pré-A1",
  A1: "A1",
  A2: "A2",
  B1: "B1",
  B2: "B2",
  C1: "C1",
  C2: "C2",
};

export interface Milestones {
  activeWords: number;
  writingPct: number; // min writing accuracy %
  listeningPct: number; // min listening/reading comprehension %
  speakingMinutes: number;
  clarityPct: number; // min phonetic clarity %
  examPct: number; // min final exam score %
}

export interface Module {
  level: Cefr;
  name: string;
  tagline: string;
  grammar: string[];
  themes: string[];
  milestones: Milestones;
}

export const CURRICULUM: Module[] = [
  {
    level: "PRE_A1",
    name: "Zero absoluto",
    tagline: "Os sons, as palavras e as frases que você usa todo dia.",
    grammar: ["Alfabeto e fonética", "Pronomes pessoais", "To Be no presente", "Artigos a, an, the", "Plurais", "This / That", "Números, horas e datas", "Perguntas com What, Where, Who"],
    themes: ["Apresentar-se", "Família", "Casa", "Comida", "Horários"],
    milestones: { activeWords: 350, writingPct: 0, listeningPct: 75, speakingMinutes: 30, clarityPct: 80, examPct: 80 },
  },
  {
    level: "A1",
    name: "Iniciante",
    tagline: "Rotina, lugares e o que você sabe fazer.",
    grammar: ["Simple Present", "Present Continuous", "There is / There are", "Preposições in, on, at", "Modal Can", "Possessivos e 's"],
    themes: ["Rotina", "Cidade", "Compras", "Trabalho simples", "Tempo livre"],
    milestones: { activeWords: 800, writingPct: 75, listeningPct: 75, speakingMinutes: 120, clarityPct: 80, examPct: 80 },
  },
  {
    level: "A2",
    name: "Básico",
    tagline: "Contar o que aconteceu e combinar o que vai acontecer.",
    grammar: ["Simple Past regular e irregular", "Past Continuous", "Conectivos", "Going to e Will", "Comparativos e superlativos", "Some, any, much, many"],
    themes: ["Viagens", "Experiências", "Planos", "Saúde", "Restaurante"],
    milestones: { activeWords: 1500, writingPct: 78, listeningPct: 78, speakingMinutes: 300, clarityPct: 82, examPct: 80 },
  },
  {
    level: "B1",
    name: "Intermediário",
    tagline: "Opinar, resolver imprevistos e se virar sozinho.",
    grammar: ["Present Perfect vs Simple Past", "Must, have to, should", "Condicionais 0 e 1", "Voz passiva básica", "Phrasal verbs essenciais"],
    themes: ["Opiniões", "Trabalho", "Problemas e soluções", "Notícias", "Tecnologia"],
    milestones: { activeWords: 3000, writingPct: 80, listeningPct: 75, speakingMinutes: 720, clarityPct: 83, examPct: 82 },
  },
  {
    level: "B2",
    name: "Intermediário avançado",
    tagline: "Reuniões, hipóteses e conversas sem travar.",
    grammar: ["Past Perfect", "Futuros contínuo e perfeito", "Condicionais 2 e 3", "Reported Speech", "Relative Clauses", "Conectivos formais"],
    themes: ["Reuniões", "Entrevistas", "Negociação", "Ciência", "Cultura"],
    milestones: { activeWords: 5000, writingPct: 82, listeningPct: 80, speakingMinutes: 1500, clarityPct: 85, examPct: 85 },
  },
  {
    level: "C1",
    name: "Avançado",
    tagline: "Precisão, registro e nuance no trabalho e na academia.",
    grammar: ["Inversões enfáticas", "Mixed Conditionals", "Subjuntivo", "Collocations", "Expressões idiomáticas", "Nuances de registro"],
    themes: ["Apresentações executivas", "Artigos acadêmicos", "Liderança", "Debate", "Mídia"],
    milestones: { activeWords: 8500, writingPct: 88, listeningPct: 90, speakingMinutes: 2700, clarityPct: 88, examPct: 85 },
  },
  {
    level: "C2",
    name: "Proficiente",
    tagline: "Estilo, retórica e domínio de nativo culto.",
    grammar: ["Estilística", "Retórica", "Figuras de linguagem", "Precisão gramatical absoluta", "Regionalismos, gírias e jargões", "Argumentação persuasiva"],
    themes: ["Literatura", "Discurso público", "Humor e ironia", "Jargão técnico", "Persuasão"],
    milestones: { activeWords: 12000, writingPct: 93, listeningPct: 92, speakingMinutes: 4200, clarityPct: 92, examPct: 88 },
  },
];

export const MODULE_BY_LEVEL = Object.fromEntries(CURRICULUM.map((m) => [m.level, m])) as Record<Cefr, Module>;

export function nextLevel(level: Cefr): Cefr | null {
  const i = CEFR.indexOf(level);
  return i < CEFR.length - 1 ? CEFR[i + 1] : null;
}

/** Same rule as the SQL function process_whatsapp_progress. */
export function readyForFinalExam(
  m: Milestones,
  p: { activeWords: number; writingPct: number; listeningPct: number; speakingMinutes: number; clarityPct: number },
): boolean {
  return (
    p.activeWords >= m.activeWords &&
    p.writingPct >= m.writingPct &&
    p.listeningPct >= m.listeningPct &&
    p.speakingMinutes >= m.speakingMinutes &&
    p.clarityPct >= m.clarityPct
  );
}

/** Weighted moving average: 85% history, 15% new interaction. */
export function ewma(previous: number, next: number): number {
  return Math.round((previous * 0.85 + next * 0.15) * 100) / 100;
}
