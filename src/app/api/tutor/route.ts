import { generateText, Output } from "ai";
import { z } from "zod";
import { TutorReply, CefrSchema } from "@/lib/ai/contracts";
import { tutorSystemPrompt } from "@/lib/ai/prompts";
import { AI_NOT_CONFIGURED, TUTOR_MODEL, aiConfigured } from "@/lib/ai/model";

const Body = z.object({
  level: CefrSchema,
  channel: z.enum(["whatsapp", "app"]).default("app"),
  scenario: z.string().max(200).optional(),
  media_kind: z.enum(["TEXT", "AUDIO"]).default("TEXT"),
  message: z.string().min(1).max(2000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(12).default([]),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Pedido inválido." }, { status: 400 });
  if (!aiConfigured()) return Response.json({ error: AI_NOT_CONFIGURED }, { status: 503 });

  const { level, channel, scenario, media_kind, message, history } = parsed.data;
  try {
    const { output } = await generateText({
      model: TUTOR_MODEL,
      output: Output.object({ schema: TutorReply }),
      system: tutorSystemPrompt(level, { channel, scenario }),
      messages: [
        ...history,
        { role: "user", content: media_kind === "AUDIO" ? `[audio transcript] ${message}` : message },
      ],
    });
    return Response.json(output);
  } catch (err) {
    console.error("tutor failed", err);
    return Response.json({ error: "O tutor não respondeu agora. Tente de novo." }, { status: 502 });
  }
}
