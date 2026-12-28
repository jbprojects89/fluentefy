import { generateText, Output } from "ai";
import { z } from "zod";
import { TutorReply, CefrSchema } from "@/lib/ai/contracts";
import { tutorSystemPrompt } from "@/lib/ai/prompts";
import { AI_NOT_CONFIGURED, AI_NO_CREDIT, aiConfigured, isQuotaError, withBackup } from "@/lib/ai/model";
import { LANG_BY_CODE } from "@/lib/content/languages";
import { LANG_CODES } from "@/lib/content/types";
import { TUTOR_BY_ID } from "@/lib/tutors";

export const maxDuration = 60;

const Body = z.object({
  level: CefrSchema,
  lang: z.enum(LANG_CODES).default("en"),
  mode: z.enum(["chat", "writing", "speaking"]).default("chat"),
  channel: z.enum(["whatsapp", "app"]).default("app"),
  scenario: z.string().max(300).optional(),
  media_kind: z.enum(["TEXT", "AUDIO"]).default("TEXT"),
  message: z.string().min(1).max(3000),
  tutor: z.string().max(40).optional(),
  /** The learner's recurring mistakes, from the mistake notebook. */
  focus: z.array(z.object({ original: z.string().max(200), correction: z.string().max(200), topic: z.string().max(60) })).max(5).default([]),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(12).default([]),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Pedido inválido." }, { status: 400 });
  if (!aiConfigured()) return Response.json({ error: AI_NOT_CONFIGURED }, { status: 503 });

  const { level, lang, mode, channel, scenario, media_kind, message, history, tutor, focus } = parsed.data;
  const t = tutor ? TUTOR_BY_ID[tutor] : undefined;
  const persona = t && t.lang === lang ? { name: t.name, city: t.city, country: t.country, style: t.style } : undefined;
  const language = LANG_BY_CODE[lang].native === "English" ? "English" : `${LANG_BY_CODE[lang].native} (${LANG_BY_CODE[lang].name})`;
  try {
    const { output } = await withBackup("tutor", (settings) => generateText({
      ...settings,
      output: Output.object({ schema: TutorReply }),
      system: tutorSystemPrompt(level, { channel, scenario, language, mode, persona, focus }),
      messages: [
        ...history,
        { role: "user", content: media_kind === "AUDIO" ? `[audio transcript] ${message}` : message },
      ],
    }));
    return Response.json(output);
  } catch (err) {
    console.error("tutor failed", err);
    const credit = isQuotaError(err);
    return Response.json(
      { error: credit ? AI_NO_CREDIT : "O tutor não respondeu agora. Tente de novo." },
      { status: credit ? 402 : 502 },
    );
  }
}
