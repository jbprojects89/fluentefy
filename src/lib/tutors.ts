import type { LangCode } from "@/lib/content/types";

/** How a character is drawn. Every field maps to a part of the SVG in components/tutor/Character.tsx. */
export interface Look {
  skin: string;
  hair: string;
  hairStyle: "short" | "long" | "bun" | "curly" | "bob" | "spiky";
  shirt: string;
  accent: string;
  glasses?: boolean;
  beard?: boolean;
}

/** A native-speaker tutor. Original characters: names, bios and looks are made up for Fluently. */
export interface Tutor {
  id: string;
  lang: LangCode;
  name: string;
  city: string;
  country: string;
  flag: string;
  /** BCP-47 tag used for the voice (gives the accent: en-US vs en-GB, es-ES vs es-MX). */
  speech: string;
  gender: "f" | "m";
  pitch: number;
  rate: number;
  look: Look;
  bio: string; // Portuguese
  style: string; // Portuguese, how they teach
  /** Short lines in the target language the tutor says in the UI. */
  lines: {
    hello: string;
    right: string[];
    wrong: string[];
    almost: string;
    listen: string;
    yourTurn: string;
    done: string;
  };
}

export const TUTORS: Tutor[] = [
  {
    id: "emma", lang: "en", name: "Emma", city: "Chicago", country: "Estados Unidos", flag: "🇺🇸", speech: "en-US", gender: "f", pitch: 1.1, rate: 0.95,
    look: { skin: "#f2c9a8", hair: "#8a4b2a", hairStyle: "long", shirt: "#6366f1", accent: "#a5b4fc" },
    bio: "Professora de inglês americano, apaixonada por podcasts e café.",
    style: "Corrige um erro de cada vez e sempre mostra como um nativo diria.",
    lines: { hello: "Hi! I'm Emma. Ready to practice?", right: ["Great job!", "Perfect!", "Nice one!", "Exactly!"], wrong: ["Not quite.", "Almost there.", "Let's fix this one."], almost: "Close! Listen again.", listen: "Listen carefully.", yourTurn: "Your turn!", done: "Awesome work today!" },
  },
  {
    id: "oliver", lang: "en", name: "Oliver", city: "Londres", country: "Reino Unido", flag: "🇬🇧", speech: "en-GB", gender: "m", pitch: 0.95, rate: 0.95,
    look: { skin: "#e8b896", hair: "#2b2b2b", hairStyle: "short", shirt: "#0f766e", accent: "#5eead4", glasses: true },
    bio: "Ex-guia de turismo em Londres, ensina inglês britânico para viagem e trabalho.",
    style: "Calmo e direto: explica o motivo do erro em uma frase.",
    lines: { hello: "Hello! I'm Oliver. Shall we begin?", right: ["Brilliant!", "Spot on!", "Lovely!", "Well done!"], wrong: ["Not quite.", "Have another look.", "Let's sort this out."], almost: "Nearly! Have another listen.", listen: "Listen closely.", yourTurn: "Over to you!", done: "Cheers, great session!" },
  },
  {
    id: "lucia", lang: "es", name: "Lucía", city: "Madri", country: "Espanha", flag: "🇪🇸", speech: "es-ES", gender: "f", pitch: 1.1, rate: 0.95,
    look: { skin: "#eac09c", hair: "#1f1410", hairStyle: "bun", shirt: "#e11d48", accent: "#fda4af" },
    bio: "Madrilenha, professora de espanhol peninsular e fã de flamenco.",
    style: "Animada, usa exemplos do dia a dia e aponta os falsos cognatos com o português.",
    lines: { hello: "¡Hola! Soy Lucía. ¿Empezamos?", right: ["¡Muy bien!", "¡Perfecto!", "¡Genial!", "¡Exacto!"], wrong: ["Casi.", "No exactamente.", "Vamos a corregirlo."], almost: "¡Casi! Escucha otra vez.", listen: "Escucha con atención.", yourTurn: "¡Te toca!", done: "¡Buen trabajo hoy!" },
  },
  {
    id: "mateo", lang: "es", name: "Mateo", city: "Cidade do México", country: "México", flag: "🇲🇽", speech: "es-MX", gender: "m", pitch: 0.95, rate: 0.95,
    look: { skin: "#c98e63", hair: "#120c0a", hairStyle: "curly", shirt: "#059669", accent: "#6ee7b7", beard: true },
    bio: "Mexicano, ensina o espanhol da América Latina com muito humor.",
    style: "Paciente: repete devagar e pede para você falar junto.",
    lines: { hello: "¡Qué tal! Soy Mateo. ¿Le echamos ganas?", right: ["¡Muy bien!", "¡Excelente!", "¡Padrísimo!", "¡Eso!"], wrong: ["Casi.", "Mmm, no exactamente.", "Vamos a corregirlo."], almost: "¡Casi! Escúchalo otra vez.", listen: "Escucha bien.", yourTurn: "¡Te toca!", done: "¡Muy buen trabajo!" },
  },
  {
    id: "camille", lang: "fr", name: "Camille", city: "Paris", country: "França", flag: "🇫🇷", speech: "fr-FR", gender: "f", pitch: 1.1, rate: 0.92,
    look: { skin: "#f5d3b8", hair: "#c58b4c", hairStyle: "bob", shirt: "#2563eb", accent: "#93c5fd" },
    bio: "Parisiense, professora de francês e leitora de quadrinhos.",
    style: "Foca na pronúncia: sons nasais e ligações entre as palavras.",
    lines: { hello: "Bonjour ! Moi, c'est Camille. On commence ?", right: ["Très bien !", "Parfait !", "Bravo !", "Exactement !"], wrong: ["Pas tout à fait.", "Presque.", "On corrige ensemble."], almost: "Presque ! Écoute encore.", listen: "Écoute bien.", yourTurn: "À toi !", done: "Super travail aujourd'hui !" },
  },
  {
    id: "giulia", lang: "it", name: "Giulia", city: "Roma", country: "Itália", flag: "🇮🇹", speech: "it-IT", gender: "f", pitch: 1.08, rate: 0.95,
    look: { skin: "#ecc3a0", hair: "#3b2416", hairStyle: "curly", shirt: "#16a34a", accent: "#86efac" },
    bio: "Romana, ensina italiano com gestos, comida e música.",
    style: "Muito expressiva: celebra cada acerto e explica os erros com calma.",
    lines: { hello: "Ciao! Sono Giulia. Cominciamo?", right: ["Bravissimo!", "Perfetto!", "Ottimo!", "Esatto!"], wrong: ["Non proprio.", "Quasi.", "Correggiamo insieme."], almost: "Quasi! Ascolta di nuovo.", listen: "Ascolta bene.", yourTurn: "Tocca a te!", done: "Ottimo lavoro oggi!" },
  },
  {
    id: "lukas", lang: "de", name: "Lukas", city: "Berlim", country: "Alemanha", flag: "🇩🇪", speech: "de-DE", gender: "m", pitch: 0.92, rate: 0.92,
    look: { skin: "#f3d0b4", hair: "#d6a65a", hairStyle: "spiky", shirt: "#d97706", accent: "#fcd34d" },
    bio: "Berlinense, engenheiro que virou professor de alemão.",
    style: "Organizado: mostra a regra (artigo, caso, ordem do verbo) e um exemplo.",
    lines: { hello: "Hallo! Ich bin Lukas. Fangen wir an?", right: ["Sehr gut!", "Perfekt!", "Super!", "Genau!"], wrong: ["Nicht ganz.", "Fast.", "Wir korrigieren das."], almost: "Fast! Hör noch einmal.", listen: "Hör gut zu.", yourTurn: "Du bist dran!", done: "Tolle Arbeit heute!" },
  },
  {
    id: "yuki", lang: "ja", name: "Yuki", city: "Tóquio", country: "Japão", flag: "🇯🇵", speech: "ja-JP", gender: "f", pitch: 1.12, rate: 0.9,
    look: { skin: "#f6d7bd", hair: "#111111", hairStyle: "bob", shirt: "#dc2626", accent: "#fca5a5" },
    bio: "De Tóquio, ensina japonês do dia a dia e um pouco de cultura pop.",
    style: "Gentil: mostra a frase em kana, a romanização e o nível de formalidade.",
    lines: { hello: "こんにちは！ゆきです。はじめましょう！", right: ["すごい！", "かんぺき！", "いいですね！", "そうです！"], wrong: ["ちょっとちがいます。", "おしい！", "いっしょになおしましょう。"], almost: "おしい！もういちどきいて。", listen: "よくきいてください。", yourTurn: "どうぞ！", done: "きょうもよくがんばりました！" },
  },
  {
    id: "minjun", lang: "ko", name: "Min-jun", city: "Seul", country: "Coreia do Sul", flag: "🇰🇷", speech: "ko-KR", gender: "m", pitch: 0.95, rate: 0.9,
    look: { skin: "#f1d2b6", hair: "#1a1a1a", hairStyle: "short", shirt: "#0891b2", accent: "#67e8f9", glasses: true },
    bio: "De Seul, ensina coreano com frases de séries e do cotidiano.",
    style: "Explica as terminações de polidez e repete devagar.",
    lines: { hello: "안녕하세요! 민준이에요. 시작할까요?", right: ["잘했어요!", "완벽해요!", "좋아요!", "맞아요!"], wrong: ["조금 달라요.", "아까워요!", "같이 고쳐 봐요."], almost: "아까워요! 다시 들어 보세요.", listen: "잘 들어 보세요.", yourTurn: "이제 해 보세요!", done: "오늘 정말 잘했어요!" },
  },
  {
    id: "lin", lang: "zh", name: "Lin", city: "Pequim", country: "China", flag: "🇨🇳", speech: "zh-CN", gender: "f", pitch: 1.1, rate: 0.88,
    look: { skin: "#f3d5ba", hair: "#141414", hairStyle: "long", shirt: "#b91c1c", accent: "#fca5a5" },
    bio: "De Pequim, ensina mandarim com foco nos tons.",
    style: "Marca o tom de cada sílaba e pede que você imite a melodia.",
    lines: { hello: "你好！我是林老师。我们开始吧！", right: ["很好！", "太棒了！", "完全正确！", "对！"], wrong: ["不太对。", "差一点！", "我们一起改一下。"], almost: "差一点！再听一遍。", listen: "请仔细听。", yourTurn: "该你了！", done: "今天学得很好！" },
  },
];

export const TUTOR_BY_ID = Object.fromEntries(TUTORS.map((t) => [t.id, t])) as Record<string, Tutor>;

export const tutorsFor = (lang: LangCode) => TUTORS.filter((t) => t.lang === lang);

/** The learner's chosen tutor for a language, or the first one. */
export function tutorFor(lang: LangCode, chosen?: string): Tutor {
  const t = chosen ? TUTOR_BY_ID[chosen] : undefined;
  return t && t.lang === lang ? t : tutorsFor(lang)[0];
}

export const pick = <T,>(arr: T[], seed = Date.now()) => arr[Math.abs(seed) % arr.length];

/** Deterministic look for scene characters (dialogue speakers), so each name always looks the same. */
const SKINS = ["#f6d7bd", "#f2c9a8", "#e8b896", "#d9a47c", "#c98e63", "#a86f4c", "#7a4e33"];
const HAIRS = ["#111111", "#2b1a12", "#5a3825", "#8a4b2a", "#c58b4c", "#d6a65a", "#6b6b6b"];
const SHIRTS = ["#6366f1", "#e11d48", "#0f766e", "#d97706", "#2563eb", "#7c3aed", "#059669", "#db2777"];
const STYLES: Look["hairStyle"][] = ["short", "long", "bun", "curly", "bob", "spiky"];

function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function lookFor(name: string): Look {
  const at = <T,>(arr: T[], field: string) => arr[hashOf(`${field}:${name}`) % arr.length];
  return { skin: at(SKINS, "skin"), hair: at(HAIRS, "hair"), hairStyle: at(STYLES, "style"), shirt: at(SHIRTS, "shirt"), accent: "#ffffff", glasses: hashOf(`g:${name}`) % 5 === 0 };
}
