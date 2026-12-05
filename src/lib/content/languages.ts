import type { LangCode } from "./types";

export interface LangInfo {
  code: LangCode;
  name: string; // Portuguese
  native: string;
  flag: string;
  /** BCP-47 tag for speech synthesis and recognition. */
  speech: string;
  /** Uses a non-Latin script (romanization shown under the text). */
  script: "latin" | "cjk";
  exams: string[];
  hello: string;
  color: string;
}

export const LANGS: LangInfo[] = [
  { code: "en", name: "Inglês", native: "English", flag: "🇺🇸", speech: "en-US", script: "latin", exams: ["Cambridge (KET, PET, FCE, CAE, CPE)", "TOEFL", "IELTS"], hello: "Hello!", color: "#4f46e5" },
  { code: "es", name: "Espanhol", native: "Español", flag: "🇪🇸", speech: "es-ES", script: "latin", exams: ["DELE", "SIELE"], hello: "¡Hola!", color: "#e11d48" },
  { code: "fr", name: "Francês", native: "Français", flag: "🇫🇷", speech: "fr-FR", script: "latin", exams: ["DELF", "DALF", "TCF"], hello: "Bonjour !", color: "#2563eb" },
  { code: "it", name: "Italiano", native: "Italiano", flag: "🇮🇹", speech: "it-IT", script: "latin", exams: ["CILS", "CELI", "PLIDA"], hello: "Ciao!", color: "#059669" },
  { code: "de", name: "Alemão", native: "Deutsch", flag: "🇩🇪", speech: "de-DE", script: "latin", exams: ["Goethe-Zertifikat", "TestDaF", "telc"], hello: "Hallo!", color: "#d97706" },
  { code: "ja", name: "Japonês", native: "日本語", flag: "🇯🇵", speech: "ja-JP", script: "cjk", exams: ["JLPT (N5 → N1)"], hello: "こんにちは", color: "#dc2626" },
  { code: "ko", name: "Coreano", native: "한국어", flag: "🇰🇷", speech: "ko-KR", script: "cjk", exams: ["TOPIK I e II"], hello: "안녕하세요", color: "#0891b2" },
  { code: "zh", name: "Mandarim", native: "中文", flag: "🇨🇳", speech: "zh-CN", script: "cjk", exams: ["HSK 1 → 9"], hello: "你好", color: "#b91c1c" },
];

export const LANG_BY_CODE = Object.fromEntries(LANGS.map((l) => [l.code, l])) as Record<LangCode, LangInfo>;

/** Which CEFR level each certification step roughly maps to (for the mock exams). */
export const EXAM_BY_LEVEL: Record<LangCode, Partial<Record<string, string>>> = {
  en: { A2: "Cambridge A2 Key", B1: "Cambridge B1 Preliminary", B2: "Cambridge B2 First", C1: "Cambridge C1 Advanced", C2: "Cambridge C2 Proficiency" },
  es: { A1: "DELE A1", A2: "DELE A2", B1: "DELE B1", B2: "DELE B2", C1: "DELE C1", C2: "DELE C2" },
  fr: { A1: "DELF A1", A2: "DELF A2", B1: "DELF B1", B2: "DELF B2", C1: "DALF C1", C2: "DALF C2" },
  it: { A1: "CILS A1", A2: "CILS A2", B1: "CILS Uno B1", B2: "CILS Due B2", C1: "CILS Tre C1", C2: "CILS Quattro C2" },
  de: { A1: "Goethe A1", A2: "Goethe A2", B1: "Goethe B1", B2: "Goethe B2", C1: "Goethe C1", C2: "Goethe C2" },
  ja: { A1: "JLPT N5", A2: "JLPT N4", B1: "JLPT N3", B2: "JLPT N2", C1: "JLPT N1" },
  ko: { A1: "TOPIK 1", A2: "TOPIK 2", B1: "TOPIK 3", B2: "TOPIK 4", C1: "TOPIK 5", C2: "TOPIK 6" },
  zh: { A1: "HSK 1–2", A2: "HSK 3", B1: "HSK 4", B2: "HSK 5", C1: "HSK 6", C2: "HSK 7–9" },
};
