/**
 * Study plan built on the "four pillars of fluency" (vocabulary, grammar,
 * pronunciation, speaking) and the three kinds of time in a day, as taught for
 * free by Juliana de Camargo on YouTube, plus well-studied habit research:
 * - Focused time ("bundinha na cadeira"): new vocabulary every day, grammar
 *   most days, one pronunciation day and one free day with real content.
 * - Busy hands (shower, dishes): speak alone, out loud.
 * - Free hands (queues, bus): flashcard reviews.
 * - Consistency over intensity: a 5-minute minimum day, never miss twice,
 *   implementation intentions ("after X, I do Y") and a weekly review.
 * Pure functions only: the store keeps the state, pages render it.
 */
import { CEFR, type Cefr } from "@/lib/curriculum";

export type Pillar = "vocab" | "grammar" | "pron" | "speaking" | "input" | "review" | "writing";
/** chair: focused time; busy: hands busy, mouth free; free: in-between moments with the phone. */
export type Mode = "chair" | "busy" | "free";

export const PILLAR: Record<Pillar, { label: string; icon: string }> = {
  vocab: { label: "Vocabulário", icon: "🧠" },
  grammar: { label: "Gramática", icon: "🧩" },
  pron: { label: "Pronúncia", icon: "👄" },
  speaking: { label: "Fala", icon: "🗣️" },
  input: { label: "Escuta e leitura", icon: "🎧" },
  review: { label: "Revisão", icon: "🔁" },
  writing: { label: "Escrita", icon: "✍️" },
};

export const MODE: Record<Mode, { label: string; hint: string }> = {
  chair: { label: "Foco total", hint: "Sentado, celular no silencioso, só estudo." },
  busy: { label: "Mãos ocupadas", hint: "Banho, louça, faxina, caminhada: a boca está livre para falar." },
  free: { label: "Mãos livres", hint: "Fila, ônibus, esperando o café: troque a rede social pelos flashcards." },
};

export const MINUTE_OPTIONS = [15, 30, 45, 60, 90] as const;
export type Minutes = (typeof MINUTE_OPTIONS)[number];

export interface PlanConfig {
  minutes: Minutes;
  /** 0 = Sunday … 6 = Saturday; null = no rest day. */
  restDay: number | null;
  goal: string;
  why: string;
  /** Implementation intentions: the moment of the day each kind of time is attached to. */
  anchors: { chair: string; busy: string; free: string };
  createdAt: string;
}

export interface DiaryEntry {
  date: string;
  minutes: number;
  newWords: number;
  note: string;
  /** How the day felt: 1 hard, 2 ok, 3 great. */
  energy: 1 | 2 | 3;
}

export interface WeeklyReview {
  week: string; // Monday of the week, YYYY-MM-DD
  worked: string;
  change: string;
}

export interface StudyState {
  config: PlanConfig | null;
  /** Block ids done, by date. */
  done: Record<string, string[]>;
  diary: DiaryEntry[];
  reviews: WeeklyReview[];
}

export const emptyStudy = (): StudyState => ({ config: null, done: {}, diary: [], reviews: [] });

export interface Block {
  id: string;
  pillar: Pillar;
  mode: Mode;
  minutes: number;
  title: string;
  what: string;
  href: string;
}

export const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"] as const;

const lvl = (l: Cefr) => CEFR.indexOf(l);

/** How the focused minutes are split: new vocabulary, the day's focus, and an extra block. */
function split(minutes: Minutes): { vocab: number; focus: number; extra: number } {
  switch (minutes) {
    case 15: return { vocab: 5, focus: 10, extra: 0 };
    case 30: return { vocab: 10, focus: 20, extra: 0 };
    case 45: return { vocab: 10, focus: 20, extra: 15 };
    case 60: return { vocab: 15, focus: 25, extra: 20 };
    case 90: return { vocab: 15, focus: 40, extra: 35 };
  }
}

type Focus = "grammar" | "pron" | "free" | "input";

/** The day's focus. Beginners do grammar on weekdays; from B1 two weekdays turn into input days. */
function focusFor(weekday: number, level: Cefr): Focus {
  if (weekday === 6) return "pron";
  if (weekday === 0) return "free";
  if (lvl(level) >= 3 && (weekday === 2 || weekday === 4)) return "input";
  return "grammar";
}

function focusBlock(f: Focus, minutes: number, level: Cefr): Block {
  switch (f) {
    case "grammar":
      return {
        id: "grammar", pillar: "grammar", mode: "chair", minutes,
        title: "Gramática ativa",
        what: "Siga o próximo ponto do curso, sem pressa de terminar. Depois crie 3 frases suas com a regra e responda as questões do assunto.",
        href: "/biblioteca?aba=questoes&habilidade=grammar",
      };
    case "pron":
      return {
        id: "pron", pillar: "pron", mode: "chair", minutes,
        title: "Dia da pronúncia",
        what: "Escolha um som difícil, observe a boca no espelho, repita os pares mínimos e grave-se para comparar com o nativo.",
        href: "/gravacoes",
      };
    case "input":
      return {
        id: "input", pillar: "input", mode: "chair", minutes,
        title: lvl(level) >= 4 ? "Conteúdo de nativo com atenção" : "Escuta e leitura no seu nível",
        what: "Assista uma cena ou leia um texto do seu nível. Pause, repita em voz alta e anote 3 palavras para os flashcards.",
        href: "/videos",
      };
    case "free":
      return {
        id: "free", pillar: "input", mode: "chair", minutes,
        title: "Dia livre: shadowing e diversão",
        what: "Um vídeo, música ou série do seu interesse: repita junto (shadowing), cante, e repare na gramática e nos sons que você estudou.",
        href: "/praticar/speaking",
      };
  }
}

function extraBlock(weekday: number, minutes: number, level: Cefr): Block | null {
  if (!minutes) return null;
  if (weekday === 0) return null;
  if (weekday === 1 || weekday === 3 || weekday === 5) {
    return {
      id: "talk", pillar: "speaking", mode: "chair", minutes,
      title: "Conversa com o professor",
      what: "Converse por voz ou texto. Use as palavras da semana e leia com atenção cada correção.",
      href: "/conversar",
    };
  }
  if (weekday === 6) {
    return {
      id: "bank", pillar: "speaking", mode: "chair", minutes,
      title: "Questões de fala e escuta",
      what: "Responda em voz alta e faça os ditados do banco de questões.",
      href: "/biblioteca?aba=questoes&habilidade=speaking",
    };
  }
  // Tuesday and Thursday: writing from B1, listening before that.
  return lvl(level) >= 3
    ? { id: "write", pillar: "writing", mode: "chair", minutes, title: "Escrita corrigida", what: "Escreva um parágrafo sobre o seu dia ou opinião e peça correção ao professor.", href: "/praticar/writing" }
    : { id: "listen", pillar: "input", mode: "chair", minutes, title: "Listening e ditado", what: "Ouça frases em 3 velocidades e faça ditados.", href: "/praticar/listening" };
}

/** Everything planned for one day. */
export function dayPlan(config: PlanConfig, level: Cefr, date: Date): Block[] {
  const weekday = date.getDay();
  if (config.restDay === weekday) return minimumDay();
  const { vocab, focus, extra } = split(config.minutes);
  const words = lvl(level) >= 3 ? "5 a 8" : "3 a 5";
  const ex = extraBlock(weekday, extra, level);
  const blocks: Block[] = [
    {
      id: "vocab", pillar: "vocab", mode: "chair", minutes: vocab,
      title: `Vocabulário novo: ${words} expressões`,
      what: "Aprenda expressões novas da lição e mande para o baralho. No máximo " + vocab + " minutos: é para criar os cartões, não para decorar agora.",
      href: "/curso",
    },
    // Without an extra block (Sunday), its minutes go to the free day.
    focusBlock(focusFor(weekday, level), ex ? focus : focus + extra, level),
  ];
  if (ex) blocks.push(ex);
  blocks.push(
    {
      id: "review", pillar: "review", mode: "free", minutes: config.minutes >= 60 ? 10 : 5,
      title: "Revisar flashcards",
      what: `${config.anchors.free ? `Quando ${config.anchors.free.toLowerCase()}: ` : ""}revise os cartões do dia. Repetição espaçada e tentar lembrar antes de virar são o que fixa na memória.`,
      href: "/flashcards",
    },
    {
      id: "speak", pillar: "speaking", mode: "busy", minutes: config.minutes >= 60 ? 10 : 5,
      title: "Falar sozinho em voz alta",
      what: `${config.anchors.busy ? `Enquanto ${config.anchors.busy.toLowerCase()}: ` : ""}descreva o que está fazendo, conte seu dia, use as palavras novas. Vai ser estranho no começo, e é assim mesmo.`,
      href: "/gravacoes",
    },
  );
  return blocks;
}

/** The plan for a hard day: enough to keep the habit alive. */
export function minimumDay(): Block[] {
  return [
    { id: "review", pillar: "review", mode: "free", minutes: 5, title: "Revisar flashcards", what: "Só os cartões do dia. Cinco minutos mantêm o hábito vivo.", href: "/flashcards" },
    { id: "speak", pillar: "speaking", mode: "busy", minutes: 2, title: "Uma frase em voz alta", what: "Grave uma frase sobre o seu dia. Pronto, a ofensiva continua.", href: "/gravacoes" },
  ];
}

export function chairMinutes(blocks: Block[]): number {
  return blocks.filter((b) => b.mode === "chair").reduce((a, b) => a + b.minutes, 0);
}

export function totalMinutes(blocks: Block[]): number {
  return blocks.reduce((a, b) => a + b.minutes, 0);
}

export function ymd(d: Date): string {
  return d.toLocaleDateString("en-CA");
}

/** Monday of the week that contains `d`. */
export function mondayOf(d: Date): Date {
  const m = new Date(d);
  m.setHours(12, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

export function weekPlan(config: PlanConfig, level: Cefr, anyDay: Date): { date: string; weekday: number; blocks: Block[] }[] {
  const mon = mondayOf(anyDay);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    return { date: ymd(d), weekday: d.getDay(), blocks: dayPlan(config, level, d) };
  });
}

/** A day counts as studied when at least one block was done. */
export function studied(study: StudyState, date: string): boolean {
  return (study.done[date]?.length ?? 0) > 0 || study.diary.some((e) => e.date === date && e.minutes > 0);
}

export interface Consistency {
  /** Days in a row with something done, ending today or yesterday. */
  run: number;
  /** Last 28 days, oldest first. */
  days: { date: string; done: boolean; rest: boolean }[];
  /** Share of planned days (rest days and days before the plan excluded) done in the last 28 days. */
  rate: number;
  /** Yesterday was missed and today is still open: the "never miss twice" warning. */
  missedYesterday: boolean;
}

export function consistency(study: StudyState, now: Date): Consistency {
  const days: Consistency["days"] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const date = ymd(d);
    days.push({ date, done: studied(study, date), rest: study.config?.restDay === d.getDay() });
  }
  let run = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].done) run++;
    else if (i === days.length - 1 || days[i].rest) continue; // today still open, rest days don't break it
    else break;
  }
  // Only days since the plan was created count as planned.
  const since = study.config?.createdAt ?? "";
  const planned = days.filter((d) => !d.rest && d.date >= since);
  const rate = planned.length ? Math.round((planned.filter((d) => d.done).length / planned.length) * 100) : 0;
  const y = days[days.length - 2];
  return { run, days, rate, missedYesterday: Boolean(study.config) && !y.done && !y.rest && !days[days.length - 1].done };
}

/** Totals for the week starting on `monday`, from the diary and the plan checkmarks. */
export function weekSummary(study: StudyState, monday: Date) {
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return ymd(d);
  });
  const entries = study.diary.filter((e) => dates.includes(e.date));
  return {
    daysStudied: dates.filter((d) => studied(study, d)).length,
    minutes: entries.reduce((a, e) => a + e.minutes, 0),
    newWords: entries.reduce((a, e) => a + e.newWords, 0),
    blocksDone: dates.reduce((a, d) => a + (study.done[d]?.length ?? 0), 0),
  };
}
