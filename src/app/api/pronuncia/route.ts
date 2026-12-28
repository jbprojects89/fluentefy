import { generateText, Output } from "ai";
import { z } from "zod";
import { CefrSchema } from "@/lib/ai/contracts";
import { AI_NOT_CONFIGURED, AI_NO_CREDIT, aiConfigured, isQuotaError, withBackup } from "@/lib/ai/model";
import { LANG_BY_CODE } from "@/lib/content/languages";
import { LANG_CODES } from "@/lib/content/types";

export const maxDuration = 60;

/** About 90 seconds of opus audio, base64. */
const MAX_AUDIO = 2_000_000;

const Body = z.object({
  lang: z.enum(LANG_CODES),
  level: CefrSchema,
  /** What the learner tried to say; empty for free speaking. */
  target: z.string().max(600).default(""),
  /** The question or topic for free speaking. */
  topic: z.string().max(300).optional(),
  audio: z.string().min(100).max(MAX_AUDIO),
  mime: z.string().max(60).default("audio/webm"),
  /** Browser speech recognition transcript, as a hint. */
  transcript: z.string().max(2000).optional(),
});

const Feedback = z.object({
  score: z.number().min(0).max(100).describe("Overall pronunciation score for the learner's level, 0-100"),
  intelligibility: z.string().describe("One sentence in Brazilian Portuguese: would a native understand this easily?"),
  heard: z.string().describe("Exactly what you heard, in the target language"),
  words: z
    .array(z.object({ word: z.string(), ok: z.boolean(), tip: z.string().optional().describe("Portuguese tip for this word when not ok: which sound, and how to place the mouth") }))
    .max(40)
    .describe("Each word of the target (or of what was heard, for free speaking), in order"),
  rhythm: z.string().describe("Portuguese comment on stress, rhythm, linking and intonation"),
  strengths: z.array(z.string()).max(3).describe("What was good, in Portuguese"),
  next_steps: z.array(z.string()).max(3).describe("Concrete exercises for next time, in Portuguese"),
  corrections: z
    .array(z.object({ original: z.string(), corrected: z.string(), explanation: z.string() }))
    .max(5)
    .optional()
    .describe("Free speaking only: grammar or word-choice fixes, explanation in Portuguese"),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Gravação inválida ou longa demais (máximo de 90 segundos)." }, { status: 400 });
  if (!aiConfigured()) return Response.json({ error: AI_NOT_CONFIGURED }, { status: 503 });

  const { lang, level, target, topic, audio, mime, transcript } = parsed.data;
  const language = LANG_BY_CODE[lang].native;
  const free = !target.trim();

  try {
    const { output } = await withBackup("pronunciation", (settings) => generateText({
      ...settings,
      output: Output.object({ schema: Feedback }),
      system: [
        `You are a kind, precise ${language} pronunciation coach for Brazilian learners at CEFR ${level}.`,
        "Listen to the audio itself; do not judge from spelling. The goal is clear, confident, intelligible speech, not a perfect native accent.",
        "Point out the typical Brazilian Portuguese interferences you actually hear (extra vowel at the end or start of words, TH as T/F/D, short and long vowels merged, -ed endings, R and H, nasal vowels, open É/Ó, final L as U) and say how to place the tongue, lips and jaw.",
        free
          ? "This is free speaking. List the words you heard in `words` (only mark ok=false for words with a pronunciation problem) and add grammar or vocabulary corrections in `corrections`."
          : "Compare with the target sentence word by word. In `words`, keep the target words in order.",
        "Score for the learner's level: 90+ very clear, 70-89 understandable with small issues, 50-69 needs effort to understand, below 50 hard to understand. Be honest and encouraging.",
        "Write every explanation in Brazilian Portuguese, short and practical.",
      ].join("\n"),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: free
                ? `Free speaking${topic ? ` about: "${topic}"` : ""}.${transcript ? ` Browser transcript (may be wrong): "${transcript}".` : ""}`
                : `Target sentence: "${target}".${transcript ? ` Browser transcript (may be wrong): "${transcript}".` : ""}`,
            },
            { type: "file", data: audio, mediaType: mime.split(";")[0] || "audio/webm" },
          ],
        },
      ],
    }));
    return Response.json(output);
  } catch (err) {
    console.error("pronuncia failed", err);
    if (isQuotaError(err)) return Response.json({ error: AI_NO_CREDIT }, { status: 402 });
    return Response.json({ error: "Não foi possível analisar o áudio agora. Tente de novo." }, { status: 502 });
  }
}
