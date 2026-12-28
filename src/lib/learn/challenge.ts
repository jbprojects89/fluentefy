/**
 * The 90-day challenge: three blocks of 30 days, one new habit at a time
 * (vocabulary, then speaking, then reading and listening), each keeping the
 * habits of the block before. The weekly schedule is the learner's own, based
 * on a free video by Juliana de Camargo (credited on the plan page).
 * Pure data and functions; ./studyplan turns a day into plan blocks.
 */
import type { Block } from "./studyplan";

export type Month = 1 | 2 | 3;
export const CHALLENGE_DAYS = 90;
const MONTH_DAYS = 30;

export const CHALLENGE_MONTHS: { month: Month; icon: string; title: string; days: string; focus: string; goal: string }[] = [
  { month: 1, icon: "🟢", title: "Construir vocabulário", days: "dias 1 a 30", focus: "5 a 10 palavras novas por dia, um tema por dia, com flashcards e frases suas.", goal: "Após 30 dias: ter uma rotina de aprendizado e revisão de vocabulário." },
  { month: 2, icon: "🟡", title: "Desenvolver a fala", days: "dias 31 a 60", focus: "O vocabulário continua, e todo dia você grava a sua voz falando de um tema.", goal: "Após 60 dias: conseguir falar sobre assuntos pessoais com mais facilidade." },
  { month: 3, icon: "🔵", title: "Melhorar a compreensão", days: "dias 61 a 90", focus: "Vocabulário e fala continuam, e entram leitura e escuta no seu nível.", goal: "Após 90 dias: compreender melhor conteúdos simples e combinar vocabulário, fala e escuta." },
];

const utc = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const DAY = 86_400_000;

/** 1 on the start date. Below 1 before the start, above 90 once it is over. */
export const challengeDay = (start: string, date: string): number => Math.round((utc(date) - utc(start)) / DAY) + 1;

/** Before the start counts as month 1; after day 90 the month 3 routine goes on. */
export const monthOf = (day: number): Month => Math.min(3, Math.max(1, Math.ceil(day / MONTH_DAYS))) as Month;

/** The start date that makes `date` the first day of `month`. */
export const startForMonth = (month: Month, date: string): string => new Date(utc(date) - (month - 1) * MONTH_DAYS * DAY).toISOString().slice(0, 10);

type Day = { theme: string; what: string; href: string };

/** Sunday first, like Date.getDay(). */
const VOCAB: Day[] = [
  { theme: "Revisão da semana", what: "", href: "/flashcards" },
  { theme: "Apresentações", what: "Aprenda 5 a 10 palavras sobre informações pessoais: nome, idade, cidade, profissão.", href: "/curso/intro" },
  { theme: "Casa e família", what: "Aprenda 5 a 10 palavras sobre familiares e objetos da casa.", href: "/curso/routine" },
  { theme: "Alimentação", what: "Estude 5 a 10 palavras de alimentos, bebidas e refeições.", href: "/curso/food" },
  { theme: "Trabalho e estudos", what: "Aprenda 5 a 10 palavras da sua rotina de trabalho ou estudo.", href: "/curso/work" },
  { theme: "Verbos frequentes", what: "Estude os verbos que aparecem em tudo: ir, ter, fazer e conseguir (em inglês: go, have, do, make e get).", href: "/curso/routine" },
  { theme: "Frases úteis", what: "Junte as palavras da semana em frases que você usaria de verdade.", href: "/criar" },
];

const TALK: Day[] = [
  { theme: "Rever gravações", what: "Ouça as gravações da semana e anote uma coisa que melhorou e uma para melhorar.", href: "/gravacoes" },
  { theme: "Apresentar-se", what: "Diga quem você é, de onde vem e do que gosta.", href: "/gravacoes" },
  { theme: "Descrever sua família", what: "Conte quem são, o que fazem e como são.", href: "/gravacoes" },
  { theme: "Explicar sua rotina", what: "Conte um dia normal, da manhã à noite.", href: "/gravacoes" },
  { theme: "Trabalho e estudos", what: "Explique o que você faz e o que está aprendendo.", href: "/gravacoes" },
  { theme: "Seus gostos", what: "Fale de comida, música, séries e do que você não gosta.", href: "/gravacoes" },
  { theme: "O que fez na semana", what: "Conte o que aconteceu desde segunda-feira.", href: "/gravacoes" },
];

const INPUT: (Day & { pillar: Block["pillar"] })[] = [
  { theme: "Revisar e avaliar o progresso", what: "Compare uma gravação antiga com a de ontem e preencha a revisão da semana no diário.", href: "/gravacoes", pillar: "review" },
  { theme: "Podcast para iniciantes", what: "Escolha um podcast ou canal do seu nível na biblioteca e ouça um trecho com atenção.", href: "/biblioteca", pillar: "input" },
  { theme: "História curta", what: "Leia um texto curto do seu nível e guarde 3 palavras novas.", href: "/praticar/reading", pillar: "input" },
  { theme: "Vídeo com linguagem simples", what: "Assista a uma cena com legenda no idioma. Pause e repita as falas.", href: "/videos", pillar: "input" },
  { theme: "Ouvir de novo", what: "Volte a um conteúdo que você já ouviu e identifique as palavras que reconhece.", href: "/praticar/listening", pillar: "input" },
  { theme: "Ler e explicar em voz alta", what: "Leia um texto curto e explique em voz alta, com suas palavras, o que entendeu.", href: "/praticar/reading", pillar: "input" },
  { theme: "Resumo oral da semana", what: "Grave um resumo do que você leu e ouviu nesta semana.", href: "/gravacoes", pillar: "speaking" },
];

/** The recording grows half a minute a week during month 2: 1 min, 1 min 30 s, up to 3 min. */
export function recordingGoal(day: number): string {
  const half = 2 + Math.max(0, Math.min(4, Math.floor((day - MONTH_DAYS - 1) / 7)));
  return `${Math.floor(half / 2)} min${half % 2 ? " 30 s" : ""}`;
}

/** Three equal slots; Sunday is a light review with two. */
export function challengeBlocks(day: number, weekday: number, minutes: number): Block[] {
  const month = monthOf(day);
  const slot = minutes / 3;
  const chair = (b: Omit<Block, "mode" | "minutes">): Block => ({ ...b, mode: "chair", minutes: slot });
  const cards = chair({ id: "review", pillar: "review", title: weekday === 0 ? "Revisar os flashcards da semana" : "Revisar flashcards", what: "Tente lembrar em voz alta antes de virar cada cartão.", href: "/flashcards" });

  if (month === 1) {
    if (weekday === 0) return [cards, chair({ id: "mistakes", pillar: "review", title: "Consertar os erros da semana", what: "Reescreva as frases que você errou. Se não houver nenhuma, releia as suas em voz alta.", href: "/erros" })];
    const d = VOCAB[weekday];
    return [
      { ...cards, title: "Revisar flashcards antigos" },
      chair({ id: "vocab", pillar: "vocab", title: d.theme, what: d.what, href: d.href }),
      chair({ id: "create", pillar: "speaking", title: "Criar frases e praticar a pronúncia", what: "Escreva 3 frases suas com as palavras de hoje e diga cada uma em voz alta.", href: weekday === 6 ? "/praticar/pronuncia" : "/criar" }),
    ];
  }

  const words = chair({ id: "vocab", pillar: "vocab", title: "Vocabulário e flashcards", what: "Revise os cartões do dia e aprenda 5 palavras novas, de preferência do tema de hoje.", href: "/flashcards" });
  if (month === 2) {
    const d = TALK[weekday];
    if (weekday === 0) return [cards, chair({ id: "speak", pillar: "speaking", title: d.theme, what: d.what, href: d.href })];
    return [
      words,
      chair({ id: "prepare", pillar: "writing", title: `Preparar frases: ${d.theme.toLowerCase()}`, what: "Escreva de 3 a 5 frases sobre o tema. São um apoio, não um texto para ler.", href: "/praticar/writing" }),
      chair({ id: "speak", pillar: "speaking", title: `Falar: ${d.theme.toLowerCase()}`, what: `${d.what} Meta da gravação nesta semana: ${recordingGoal(day)}.`, href: d.href }),
    ];
  }

  const d = INPUT[weekday];
  const today = chair({ id: "input", pillar: d.pillar, title: d.theme, what: weekday === 0 ? d.what : `${d.what} Com tempo sobrando, vá até 30 minutos.`, href: d.href });
  if (weekday === 0) return [cards, today];
  return [words, chair({ id: "speak", pillar: "speaking", title: "Prática oral", what: "Converse com o professor ou fale sozinho sobre um assunto seu.", href: "/conversar" }), today];
}
