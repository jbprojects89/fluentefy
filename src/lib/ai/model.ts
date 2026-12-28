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

/**
 * Tried in this order when the chosen model does not answer. Google refuses calls per
 * model when demand is high (503), so another model often works at the same moment.
 */
const BACKUP_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-3.8-flash"];

/**
 * Per task: the model, how much it thinks (set here, since the default varies by model),
 * how long one model may take, and how long all of them may take together. The total is
 * under the route's `maxDuration`, so the learner always gets an answer or a "try again"
 * message.
 */
const TASKS = {
  tutor: { env: "TUTOR_MODEL", reasoning: "low", each: 20_000, total: 54_000 },
  pronunciation: { env: "TUTOR_MODEL", reasoning: "low", each: 25_000, total: 54_000 },
  placement: { env: "PLACEMENT_MODEL", reasoning: "medium", each: 25_000, total: 54_000 },
  ingest: { env: "INGEST_MODEL", reasoning: "medium", each: 50_000, total: 100_000 },
} as const;
export type AiTask = keyof typeof TASKS;

/** What each attempt passes to `generateText`. */
export interface Attempt {
  id: string;
  settings: { model: LanguageModel; reasoning: "low" | "medium"; timeout: number; maxRetries: number };
}

/** The chosen model and then the backups. No SDK retries: `withBackup` goes to the next model instead. */
export function attemptsFor(task: AiTask): Attempt[] {
  const { env, reasoning, each } = TASKS[task];
  const ids = [...new Set([process.env[env] || DEFAULT_MODEL, ...BACKUP_MODELS])];
  return ids.map((id) => ({ id, settings: { model: gemini(id), reasoning, timeout: each, maxRetries: 0 } }));
}

/** Models that just hung, and until when to skip them, so not every message waits for the limit. */
const resting = new Map<string, number>();
const REST_MS = 5 * 60_000;
const PAUSE_MS = 2_000;
/** Less time than this is not enough for an answer. */
const MIN_MS = 3_000;

/** A model that refuses quickly may answer the next call; one that hangs is not worth the wait. */
function isTimeout(err: unknown): boolean {
  return /timeout|timed out/i.test(`${(err as Error)?.name} ${(err as Error)?.message}`);
}

/** Runs `call` with one model after the other, in up to four rounds, until one answers or the time is up. */
export async function withBackup<T>(task: AiTask, call: (settings: Attempt["settings"]) => Promise<T>): Promise<T> {
  const deadline = Date.now() + TASKS[task].total;
  const left = () => deadline - Date.now();
  const all = attemptsFor(task);
  const awake = () => all.filter((a) => (resting.get(a.id) ?? 0) <= Date.now());
  let last: unknown;
  for (let round = 0; round < 4; round++) {
    if (round > 0) {
      if (isQuotaError(last) || left() < PAUSE_MS * round + MIN_MS) break;
      await new Promise((r) => setTimeout(r, PAUSE_MS * round));
    }
    const models = awake();
    for (const { id, settings } of models.length ? models : all) {
      if (left() < MIN_MS) break;
      try {
        const result = await call({ ...settings, timeout: Math.min(settings.timeout, left()) });
        resting.delete(id);
        return result;
      } catch (err) {
        console.error(`${task}: ${id} failed`, err);
        if (isTimeout(err)) resting.set(id, Date.now() + REST_MS);
        last = err;
      }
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
