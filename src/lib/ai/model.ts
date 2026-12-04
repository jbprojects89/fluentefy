export const TUTOR_MODEL = process.env.TUTOR_MODEL ?? "anthropic/claude-sonnet-5-5";
export const INGEST_MODEL = process.env.INGEST_MODEL ?? "anthropic/claude-sonnet-5-5";

export function aiConfigured(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
}

export const AI_NOT_CONFIGURED =
  "A IA ainda não está ativa. Ative o AI Gateway no painel do Vercel (ou defina AI_GATEWAY_API_KEY).";
