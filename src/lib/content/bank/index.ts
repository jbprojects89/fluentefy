import type { LangCode } from "../types";
import type { Draft } from "./build";
import { EN_BANK } from "./en";
import { ES_BANK } from "./es";

/** Hand-written questions per language, added to the generated bank. */
export const EXTRA_BANK: Partial<Record<LangCode, Draft[]>> = {
  en: EN_BANK,
  es: ES_BANK,
};
