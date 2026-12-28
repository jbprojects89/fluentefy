import { generateText, Output } from "ai";
import { TutorReply } from "@/lib/ai/contracts";
import { tutorSystemPrompt } from "@/lib/ai/prompts";
import { connection } from "next/server";
import { FAST, aiConfigured, isQuotaError, tutorModel } from "@/lib/ai/model";

export const maxDuration = 60;

/** GET /api/ai-status — config only. GET /api/ai-status?ping=1 — runs one real tutor correction. */
export async function GET(req: Request) {
  await connection(); // evaluate env at request time
  const configured = aiConfigured();
  const provider = process.env.GOOGLE_GENERATIVE_AI_API_KEY ? "google-direct" : "gateway";
  if (!configured || !new URL(req.url).searchParams.has("ping")) return Response.json({ configured, provider });
  const started = Date.now();
  try {
    const { output } = await generateText({
      model: tutorModel(),
      ...FAST,
      output: Output.object({ schema: TutorReply }),
      system: tutorSystemPrompt("A2", { channel: "app", language: "Español (Espanhol)", mode: "chat", focus: [{ original: "yo va", correction: "yo fui", topic: "tempos verbais" }] }),
      prompt: "Ayer yo va a la playa con mi amigos.",
    });
    return Response.json({ configured, provider, ok: true, ms: Date.now() - started, sample: output });
  } catch (err) {
    const msg = String((err as Error)?.message ?? "").replace(/AIza[\w-]+/g, "[key]").slice(0, 300);
    return Response.json({ configured, provider, ok: false, quota: isQuotaError(err), error: msg }, { status: 502 });
  }
}
