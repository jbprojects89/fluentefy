import { APICallError, generateText, Output } from "ai";
import { TutorReply } from "@/lib/ai/contracts";
import { tutorSystemPrompt } from "@/lib/ai/prompts";
import { connection } from "next/server";
import { aiConfigured, attemptsFor, isQuotaError, type Attempt } from "@/lib/ai/model";

export const maxDuration = 60;

/** One real tutor correction with one model: how long it took, and the sample or the error. */
async function ping({ id, settings }: Attempt) {
  const started = Date.now();
  try {
    const { output } = await generateText({
      ...settings,
      timeout: 40_000,
      maxRetries: 0, // show the real error instead of retrying
      output: Output.object({ schema: TutorReply }),
      system: tutorSystemPrompt("A2", { channel: "app", language: "Español (Espanhol)", mode: "chat", focus: [{ original: "yo va", correction: "yo fui", topic: "tempos verbais" }] }),
      prompt: "Ayer yo va a la playa con mi amigos.",
    });
    return { model: id, ok: true, ms: Date.now() - started, sample: output };
  } catch (err) {
    const error = String((err as Error)?.message ?? "").replace(/AIza[\w-]+/g, "[key]").slice(0, 300);
    const status = APICallError.isInstance(err) ? err.statusCode : undefined;
    return { model: id, ok: false, ms: Date.now() - started, status, quota: isQuotaError(err), error };
  }
}

/** GET /api/ai-status — config only. GET /api/ai-status?ping=1 — tests the main and the backup model. */
export async function GET(req: Request) {
  await connection(); // evaluate env at request time
  const configured = aiConfigured();
  const provider = process.env.GOOGLE_GENERATIVE_AI_API_KEY ? "google-direct" : "gateway";
  if (!configured || !new URL(req.url).searchParams.has("ping")) return Response.json({ configured, provider });
  const models = await Promise.all(attemptsFor("tutor").map(ping));
  const ok = models.some((m) => m.ok);
  return Response.json({ configured, provider, ok, models }, { status: ok ? 200 : 502 });
}
