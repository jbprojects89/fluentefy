/**
 * JSON contracts the LLM must return. Shared by the app API routes, the
 * WhatsApp simulator and (as JSON Schema text) the n8n workflow.
 */
import { z } from "zod";
import { CEFR } from "@/lib/curriculum";

export const CefrSchema = z.enum(CEFR);

export const RULE_TAGS = [
  "verb_tense", "subject_verb_agreement", "article", "preposition", "word_order", "plural",
  "pronoun", "modal", "conditional", "passive", "phrasal_verb", "collocation", "false_friend",
  "literal_translation", "register", "spelling", "punctuation", "pronunciation", "idiom", "style", "gender_agreement", "conjugation", "case", "particle", "tone", "script",
] as const;

export const VocabItem = z.object({
  front_text: z.string().min(1).describe("Chunk, collocation or phrasal verb in the target language"),
  back_text: z.string().min(1).describe("Brazilian Portuguese meaning"),
  example_sentence: z.string().describe("Natural example in the target language, in a real-life context"),
});

/** Tutor (WhatsApp and in-app chat). */
export const TutorReply = z.object({
  reply_message: z
    .string()
    .describe("English reply at the learner's CEFR level, ending with a question or hook to keep the conversation going"),
  whatsapp_feedback_block: z
    .string()
    .describe("Short correction block using *asterisks* for WhatsApp bold: error → natural version + 1-line reason. Empty string when the message is great for the level"),
  correction_feedback: z.object({
    has_errors: z.boolean(),
    accuracy_score: z.number().min(0).max(100),
    errors: z.array(
      z.object({
        original: z.string(),
        correction: z.string(),
        rule_tag: z.enum(RULE_TAGS),
        explanation_pt: z.string().describe("Explanation (Portuguese up to B2; English from C1)"),
      }),
    ),
    native_phrasing: z.string().describe("How a native speaker would naturally say the whole message"),
    cefr_demonstrated: CefrSchema,
  }),
  new_vocab_items: z.array(VocabItem).max(3),
});
export type TutorReply = z.infer<typeof TutorReply>;

/** Content ingestion engine (YouTube transcript, NotebookLM notes, PDF, web text). */
export const ExerciseSchema = z.object({
  type: z.enum(["multiple_choice", "gap_fill", "true_false", "reorder", "shadowing", "open_question"]),
  prompt: z.string(),
  options: z.array(z.string()).describe("Empty array when not multiple choice"),
  answer: z.string().describe("Correct answer text (for multiple choice, the exact option text)"),
  explanation_pt: z.string(),
  source_quote: z.string().describe("Exact excerpt from the source that grounds this exercise"),
});

export const IngestionResult = z.object({
  lexical_assessment: z.object({
    estimated_source_cefr: CefrSchema,
    vocab_density_above_target_pct: z.number().min(0).max(100),
    pre_study_note_pt: z.string(),
  }),
  grounded_summary: z.string().describe("Summary adapted to target CEFR, using ONLY facts present in the source"),
  lesson_payload: z.object({
    lesson_code: z.string(),
    title: z.string(),
    objective: z.string(),
    target_grammar: z.array(z.string()),
    target_vocabulary: z.array(z.string()),
    primary_skill: z.enum(["PHONETICS", "VOCABULARY", "GRAMMAR", "READING", "LISTENING", "WRITING", "SPEAKING"]),
    estimated_minutes: z.number().int().min(3).max(30),
    exercises: z.array(ExerciseSchema).min(3).max(8),
  }),
  flashcards: z
    .array(
      z.object({
        cefr_tag: CefrSchema,
        front_text: z.string(),
        back_text: z.string(),
        example_sentence: z.string(),
        ipa_phonetic: z.string(),
      }),
    )
    .min(3)
    .max(12),
  audio_overview_script: z.object({
    host_a_name: z.string(),
    host_b_name: z.string(),
    target_pace: z.enum(["slow", "moderate", "natural", "fast"]),
    dialogue_turns: z.array(z.object({ speaker: z.enum(["A", "B"]), text: z.string() })).min(6).max(16),
  }),
});
export type IngestionResult = z.infer<typeof IngestionResult>;
