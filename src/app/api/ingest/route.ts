import { generateText, Output } from "ai";
import { z } from "zod";
import { CefrSchema, IngestionResult } from "@/lib/ai/contracts";
import { ingestionSystemPrompt } from "@/lib/ai/prompts";
import { AI_NOT_CONFIGURED, aiConfigured, withBackup } from "@/lib/ai/model";
import { fetchSourceText } from "@/lib/ingest/fetch-source";

export const maxDuration = 120;

const Body = z.object({
  source_type: z.enum(["YOUTUBE", "NOTEBOOKLM", "WEB", "PDF"]),
  target_cefr: CefrSchema,
  url: z.string().url().optional(),
  text: z.string().max(60000).optional(),
  title: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Pedido inválido." }, { status: 400 });
  if (!aiConfigured()) return Response.json({ error: AI_NOT_CONFIGURED }, { status: 503 });
  const body = parsed.data;

  let sourceText = body.text?.trim() ?? "";
  let title = body.title ?? "";
  if (!sourceText && body.url) {
    try {
      const fetched = await fetchSourceText(body.source_type, body.url);
      sourceText = fetched.text;
      title ||= fetched.title;
    } catch (err) {
      return Response.json(
        { error: `Não consegui ler a fonte automaticamente (${(err as Error).message}). Cole a transcrição ou o texto.` },
        { status: 422 },
      );
    }
  }
  if (sourceText.length < 200) {
    return Response.json({ error: "A fonte precisa ter pelo menos um parágrafo de texto." }, { status: 422 });
  }

  try {
    const { output } = await withBackup("ingest", (settings) => generateText({
      ...settings,
      output: Output.object({ schema: IngestionResult }),
      system: ingestionSystemPrompt(body.target_cefr),
      prompt: `SOURCE TYPE: ${body.source_type}\nSOURCE TITLE: ${title || "(untitled)"}\nSOURCE:\n"""\n${sourceText.slice(0, 40000)}\n"""`,
    }));
    return Response.json({ title: title || output.lesson_payload.title, source_excerpt: sourceText.slice(0, 600), ...output });
  } catch (err) {
    console.error("ingest failed", err);
    return Response.json({ error: "Não foi possível gerar a lição agora. Tente de novo." }, { status: 502 });
  }
}
