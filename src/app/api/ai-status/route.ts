import { generateText } from "ai";
import { connection } from "next/server";
import { aiConfigured, isQuotaError, tutorModel } from "@/lib/ai/model";

/** GET /api/ai-status — config only. GET /api/ai-status?ping=1 — also asks Gemini for a one-word reply. */
export async function GET(req: Request) {
  await connection(); // evaluate env at request time
  const configured = aiConfigured();
  const provider = process.env.GOOGLE_GENERATIVE_AI_API_KEY ? "google-direct" : "gateway";
  if (!configured || !new URL(req.url).searchParams.has("ping")) return Response.json({ configured, provider });
  const started = Date.now();
  try {
    const { text } = await generateText({ model: tutorModel(), prompt: "Reply with exactly one word: ok", maxOutputTokens: 20 });
    return Response.json({ configured, provider, ok: true, reply: text.trim().slice(0, 40), ms: Date.now() - started });
  } catch (err) {
    const msg = String((err as Error)?.message ?? "").replace(/AIza[\w-]+/g, "[key]").slice(0, 300);
    return Response.json({ configured, provider, ok: false, quota: isQuotaError(err), error: msg }, { status: 502 });
  }
}
