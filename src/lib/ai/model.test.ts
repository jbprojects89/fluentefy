import { expect, it } from "vitest";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { CAREFUL, FAST, LONG } from "./model";

it.each([
  ["FAST", FAST, "low"],
  ["CAREFUL", CAREFUL, "medium"],
  ["LONG", LONG, "medium"],
])("%s sends its thinking level to Gemini", async (_name, settings, level) => {
  let sent: { generationConfig?: { thinkingConfig?: { thinkingLevel?: string } } } = {};
  const google = createGoogleGenerativeAI({
    apiKey: "test",
    fetch: async (_url, init) => {
      sent = JSON.parse(String(init?.body));
      return Response.json({ candidates: [{ content: { parts: [{ text: "ok" }] }, finishReason: "STOP" }] });
    },
  });
  const { text } = await generateText({ model: google("gemini-4-hydrogen"), prompt: "hi", ...settings });
  expect(text).toBe("ok");
  expect(sent.generationConfig?.thinkingConfig?.thinkingLevel).toBe(level);
});
