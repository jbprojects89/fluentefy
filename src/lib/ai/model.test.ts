import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { attemptsFor } from "./model";

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("sends the thinking level to Gemini for the Gemini 3 models", async () => {
  for (const { id, settings } of attemptsFor("tutor").filter((a) => a.id.startsWith("gemini-3"))) {
    let sent: { generationConfig?: { thinkingConfig?: { thinkingLevel?: string } } } = {};
    const google = createGoogleGenerativeAI({
      apiKey: "test",
      fetch: async (_url, init) => {
        sent = JSON.parse(String(init?.body));
        return Response.json({ candidates: [{ content: { parts: [{ text: "ok" }] }, finishReason: "STOP" }] });
      },
    });
    await generateText({ prompt: "hi", ...settings, model: google(id) });
    expect(sent.generationConfig?.thinkingConfig?.thinkingLevel).toBe("low");
  }
});

const timeoutError = () => new DOMException("The operation was aborted due to timeout", "TimeoutError");
const busyError = () => new Error("This model is currently experiencing high demand.");

/** Calls withBackup with a fake Gemini: `answer` gets the attempt number and returns "ok" or throws. */
async function run(answer: (n: number) => string, tookMs = 500) {
  const { withBackup } = await import("./model");
  const tried: string[] = [];
  const started = Date.now();
  const result = withBackup("tutor", async ({ model, timeout }) => {
    tried.push((model as { modelId: string }).modelId);
    await new Promise((r) => setTimeout(r, Math.min(tookMs, timeout)));
    return answer(tried.length);
  }).then((value) => ({ value, error: undefined }), (error: Error) => ({ value: undefined, error }));
  await vi.runAllTimersAsync();
  return { ...(await result), tried, ms: Date.now() - started };
}

it("goes to the next model after a refusal, and starts with the main one again next time", async () => {
  vi.useFakeTimers();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  const answer = (n: number) => { if (n === 1) throw busyError(); return "ok"; };
  for (let i = 0; i < 2; i++) {
    const r = await run(answer);
    expect(r.value).toBe("ok");
    expect(r.tried).toEqual(["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
  }
});

it("skips a model that hung for five minutes", async () => {
  vi.useFakeTimers();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  await run((n) => { if (n === 1) throw timeoutError(); return "ok"; });
  expect((await run(() => "ok")).tried).toEqual(["gemini-3.1-flash-lite"]);
  vi.advanceTimersByTime(5 * 60_000);
  expect((await run(() => "ok")).tried).toEqual(["gemini-3.5-flash-lite"]);
});

it("tries every model again in a second round when all refuse", async () => {
  vi.useFakeTimers();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  const r = await run((n) => { if (n <= 4) throw busyError(); return "ok"; });
  expect(r.value).toBe("ok");
  expect(r.tried).toHaveLength(5);
});

it("does not insist when the key or the quota is the problem", async () => {
  vi.useFakeTimers();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  const r = await run(() => { throw new Error("RESOURCE_EXHAUSTED"); });
  expect(r.error?.message).toBe("RESOURCE_EXHAUSTED");
  expect(r.tried).toHaveLength(4);
});

it("gives up before the platform kills the request when every model hangs", async () => {
  vi.useFakeTimers();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "test");
  const r = await run(() => { throw timeoutError(); }, 60_000);
  expect(r.error).toBeDefined();
  expect(r.ms).toBeLessThan(60_000);
});

it("does not repeat a backup when it is already the chosen model", () => {
  vi.stubEnv("TUTOR_MODEL", "gemini-3.8-flash");
  expect(attemptsFor("tutor").map((a) => a.id)).toHaveLength(4);
});
