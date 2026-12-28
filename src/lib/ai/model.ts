import { google } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

/**
 * All AI in Fluently runs on Google Gemini.
 * - With GOOGLE_GENERATIVE_AI_API_KEY (from Google AI Studio) the app calls Gemini directly.
 * - Without it, on Vercel, the same Gemini model is reached through the AI Gateway.
 * Model ids can be overridden per task with the env vars below.
 */
const DEFAULT_MODEL = "gemini-4-hydrogen";

function gemini(id: string): LanguageModel {
  const bare = id.replace(/^google\//, "");
  return hasGoogleKey() ? google(bare) : `google/${bare}`;
}

function hasGoogleKey(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

export const tutorModel = () => gemini(process.env.TUTOR_MODEL ?? DEFAULT_MODEL);
export const ingestModel = () => gemini(process.env.INGEST_MODEL ?? DEFAULT_MODEL);
export const placementModel = () => gemini(process.env.PLACEMENT_MODEL ?? DEFAULT_MODEL);

/**
 * Call settings per kind of task. Gemini 4 Hydrogen thinks at `high` when no level
 * is given, more than a chat reply needs, so every call sets its level.
 * `timeout` stays under the route's `maxDuration`: the learner gets a "try again"
 * message instead of a request killed by the platform.
 */
export const FAST = { reasoning: "low", timeout: 45_000 } as const;
export const CAREFUL = { reasoning: "medium", timeout: 55_000 } as const;
export const LONG = { reasoning: "medium", timeout: 110_000 } as const;

/**
 * On Vercel the AI Gateway authenticates with the deployment's OIDC token,
 * which arrives per request, so the environment variable may be absent at
 * module load.
 */
export function aiConfigured(): boolean {
  return Boolean(hasGoogleKey() || process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL);
}

export const AI_NOT_CONFIGURED =
  "A IA ainda não está ativa. Defina GOOGLE_GENERATIVE_AI_API_KEY (chave do Google AI Studio) nas variáveis da Vercel.";

export const AI_NO_CREDIT =
  "A IA do Google está sem cota ou sem chave válida. Confira a GOOGLE_GENERATIVE_AI_API_KEY na Vercel e a cota no Google AI Studio.";

/** True when an AI error looks like missing credit, quota or a bad key. */
export function isQuotaError(err: unknown): boolean {
  const msg = String((err as Error)?.message ?? "");
  return /credit|quota|insufficient|402|429|RESOURCE_EXHAUSTED|API key|PERMISSION_DENIED|401|403/i.test(msg);
}
