import { generateText, Output } from "ai";
import { z } from "zod";
import { TutorReply, CefrSchema } from "@/lib/ai/contracts";
import { tutorSystemPrompt } from "@/lib/ai/prompts";
import { AI_NOT_CONFIGURED, TUTOR_MODEL, aiConfigured } from "@/lib/ai/model";
import { LANG_BY_CODE } from "@/lib/content/languages";
import { LANG_CODES } from "@/lib/content/types";

export const maxDuration = 60;

const Body = z.object({
  level: CefrSchema,
  lang: z.enum(LANG_CODES).default("en"),
  mode: z.enum(["chat", "writing", "speaking"]).default("chat"),
  channel: z.enum(["whatsapp", "app"]).default("app"),
  scenario: z.string().max(300).optional(),
  media_kind: z.enum(["TEXT", "AUDIO"]).default("TEXT"),
  message: z.string().min(1).max(3000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(12).default([]),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Pedido inválido." }, { status: 400 });
  if (!aiConfigured()) return Response.json({ error: AI_NOT_CONFIGURED }, { status: 503 });

  const { level, lang, mode, channel, scenario, media_kind, message, history } = parsed.data;
  const language = LANG_BY_CODE[lang].native === "English" ? "English" : `${LANG_BY_CODE[lang].native} (${LANG_BY_CODE[lang].name})`;
  try {
    const { output } = await generateText({
      model: TUTOR_MODEL,
      output: Output.object({ schema: TutorReply }),
      system: tutorSystemPrompt(level, { channel, scenario, language, mode }),
      messages: [
        ...history,
        { role: "user", content: media_kind === "AUDIO" ? `[audio transcript] ${message}` : message },
      ],
    });
    return Response.json(output);
  } catch (err) {
    console.error("tutor failed", err);
    const msg = String((err as Error)?.message ?? "");
    const credit = /credit|billing|payment|quota|402|insufficient/i.test(msg);
    return Response.json(
      { error: credit ? "A IA está sem créditos no AI Gateway da Vercel. Adicione créditos no painel para reativar o tutor." : "O tutor não respondeu agora. Tente de novo." },
      { status: credit ? 402 : 502 },
    );
  }
}
