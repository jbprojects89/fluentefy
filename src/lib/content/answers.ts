import { normalize } from "./index";

const IRREGULAR: Record<string, string> = { "can't": "cannot", "won't": "will not", "shan't": "shall not", "let's": "let us", "ain't": "is not" };

/** Writes English contractions in full, so "I'm" and "I am" compare equal. */
export function expandContractions(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\b(can't|won't|shan't|let's|ain't)\b/g, (w) => IRREGULAR[w])
    .replace(/\bcan not\b/g, "cannot")
    .replace(/n't\b/g, " not")
    .replace(/\b(i)'m\b/g, "$1 am")
    .replace(/'re\b/g, " are")
    .replace(/'ll\b/g, " will")
    .replace(/'ve\b/g, " have")
    .replace(/\b(he|she|it|that|what|where|who|how|there|here)'s\b/g, "$1 is");
}

/** Lenient check of a typed or assembled answer: ignores case, accents and punctuation, and English contractions. */
export function sameAnswer(given: string, answer: string, lang: string): boolean {
  if (normalize(given) === normalize(answer)) return true;
  return lang === "en" && normalize(expandContractions(given)) === normalize(expandContractions(answer));
}
