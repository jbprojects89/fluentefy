import { generateText, Output } from "ai";
import { z } from "zod";
import { LEVELS } from "@/lib/placement/types";

const MODEL = process.env.PLACEMENT_MODEL ?? "anthropic/claude-sonnet-5-5";

const Body = z.object({
  lang: z.enum(["en", "es"]),
  task: z.string().max(1000),
  text: z.string().min(1).max(4000),
  mode: z.enum(["written", "spoken"]).default("written"),
  estimatedLevel: z.enum(LEVELS),
});

const Feedback = z.object({
  level: z.enum(LEVELS),
  score: z.number().min(0).max(100),
  summary: z.string(),
  corrections: z
    .array(z.object({ original: z.string(), corrected: z.string(), explanation: z.string() }))
    .max(8),
  strengths: z.array(z.string()).max(4),
  improve: z.array(z.string()).max(4),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Pedido inválido." }, { status: 400 });
  }
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) {
    return Response.json(
      { error: "A correção por IA ainda não está configurada (falta AI_GATEWAY_API_KEY)." },
      { status: 503 },
    );
  }

  const { lang, task, text, mode, estimatedLevel } = parsed.data;
  const language = lang === "en" ? "English" : "Spanish";

  try {
    const { output } = await generateText({
      model: MODEL,
      output: Output.object({ schema: Feedback }),
      system: [
        `You are an experienced ${language} teacher and certified CEFR examiner for Brazilian learners.`,
        `Rate the learner's ${mode === "spoken" ? "spoken answer (an automatic speech transcript: ignore punctuation and capitalisation)" : "written answer"} against CEFR descriptors for range, accuracy, coherence and task fulfilment.`,
        "Be fair: a short but correct answer to an easy task cannot show more than the task allows; do not reward length alone.",
        "Write summary, explanations, strengths and improve in Brazilian Portuguese, friendly and encouraging, like a tutor.",
        "In corrections, quote the learner's exact fragment in `original`, give the natural native version in `corrected`, and explain the rule briefly. Prioritise the errors that matter most; mention typical Portuguese-speaker interference (false friends, calques) when relevant.",
        "score is 0–100 within the CEFR scale (A1≈10, A2≈25, B1≈45, B2≈62, C1≈80, C2≈95).",
      ].join("\n"),
      prompt: `Task given to the learner (objective test suggests ${estimatedLevel}):\n${task}\n\nLearner's answer:\n"""${text}"""`,
    });
    return Response.json(output);
  } catch (err) {
    console.error("assess-writing failed", err);
    return Response.json({ error: "Não foi possível corrigir agora. Tente de novo." }, { status: 502 });
  }
}
