import { google } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

/**
 * All AI in Fluently runs on Google Gemini.
 * - With GOOGLE_GENERATIVE_AI_API_KEY (from Google AI Studio) the app calls Gemini directly.
 * - Without it, on Vercel, the same Gemini model is reached through the AI Gateway.
 * Model ids can be overridden per task with the env vars below.
 */
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

function gemini(id: string): LanguageModel {
  const bare = id.replace(/^google\//, "");
  return hasGoogleKey() ? google(bare) : `google/${bare}`;
}

function hasGoogleKey(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

/** Used when the main model does not answer. */
const BACKUP_MODEL = "gemini-3.8-flash";

/**
 * Per task: the model, how much it thinks (set here, since the default varies by
 * model) and how long the main and the backup model may take. The two limits add up
 * to less than the route's `maxDuration`, so the learner always gets an answer or a
 * "try again" message.
 */
const TASKS = {
  tutor: { env: "TUTOR_MODEL", reasoning: "low", limits: [30_000, 22_000] },
  pronunciation: { env: "TUTOR_MODEL", reasoning: "low", limits: [30_000, 25_000] },
  placement: { env: "PLACEMENT_MODEL", reasoning: "medium", limits: [30_000, 25_000] },
  ingest: { env: "INGEST_MODEL", reasoning: "medium", limits: [60_000, 50_000] },
} as const;
export type AiTask = keyof typeof TASKS;

/** What each attempt passes to `generateText`. */
export interface Attempt {
  id: string;
  settings: { model: LanguageModel; reasoning: "low" | "medium"; timeout: number; maxRetries: number };
}

/** The main model and then the backup. Retries cover Google's quick "high demand" refusals (503), within the limit. */
export function attemptsFor(task: AiTask): Attempt[] {
  const { env, reasoning, limits } = TASKS[task];
  const ids = [...new Set([process.env[env] || DEFAULT_MODEL, BACKUP_MODEL])];
  return ids.map((id, i) => ({ id, settings: { model: gemini(id), reasoning, timeout: limits[i], maxRetries: i === 0 ? 2 : 1 } }));
}

/** Models that just hung, and until when to skip them, so not every message waits for the limit. */
const resting = new Map<string, number>();
const REST_MS = 5 * 60_000;

/** A model that refuses quickly may answer the next message; one that hangs is not worth the wait. */
function isTimeout(err: unknown): boolean {
  return /timeout|timed out/i.test(`${(err as Error)?.name} ${(err as Error)?.message}`);
}

/** Runs `call` with the main model and, if it fails or takes too long, with the backup. */
export async function withBackup<T>(task: AiTask, call: (settings: Attempt["settings"]) => Promise<T>): Promise<T> {
  const all = attemptsFor(task);
  const awake = all.filter((a) => (resting.get(a.id) ?? 0) <= Date.now());
  let last: unknown;
  for (const { id, settings } of awake.length ? awake : all) {
    try {
      const result = await call(settings);
      resting.delete(id);
      return result;
    } catch (err) {
      console.error(`${task}: ${id} failed`, err);
      if (isTimeout(err)) resting.set(id, Date.now() + REST_MS);
      last = err;
    }
  }
  throw last;
}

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
