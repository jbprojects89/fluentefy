import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { attemptsFor, type AiTask } from "./model";

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const MAX: Record<AiTask, number> = { tutor: 60_000, pronunciation: 60_000, placement: 60_000, ingest: 120_000 };

it.each(Object.entries(MAX) as [AiTask, number][])("%s fits both attempts in the route limit", (task, max) => {
  const total = attemptsFor(task).reduce((sum, a) => sum + a.settings.timeout, 0);
  expect(total).toBeLessThan(max);
});

it("sends the thinking level to Gemini for both models", async () => {
  for (const { id, settings } of attemptsFor("tutor")) {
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

it("uses the backup, then skips a model that hung for five minutes", async () => {
  vi.useFakeTimers();
  const { withBackup, attemptsFor: attempts } = await import("./model");
  const [main, backup] = attempts("tutor").map((a) => a.settings.timeout);
  const tried: number[] = [];
  const call = async ({ timeout }: { timeout: number }) => {
    tried.push(timeout);
    if (timeout === main) throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
    return "ok";
  };
  expect(await withBackup("tutor", call)).toBe("ok");
  expect(await withBackup("tutor", call)).toBe("ok");
  expect(tried).toEqual([main, backup, backup]);
  vi.advanceTimersByTime(5 * 60_000 + 1);
  await withBackup("tutor", call);
  expect(tried.slice(3)).toEqual([main, backup]);
});

it("tries the main model again on the next message after a quick refusal", async () => {
  const { withBackup, attemptsFor: attempts } = await import("./model");
  const [main, backup] = attempts("tutor").map((a) => a.settings.timeout);
  const tried: number[] = [];
  const call = async ({ timeout }: { timeout: number }) => {
    tried.push(timeout);
    if (timeout === main) throw new Error("This model is currently experiencing high demand.");
    return "ok";
  };
  await withBackup("tutor", call);
  await withBackup("tutor", call);
  expect(tried).toEqual([main, backup, main, backup]);
});

it("throws the last error when both fail, and still tries again next time", async () => {
  const { withBackup } = await import("./model");
  const call = vi.fn().mockRejectedValue(new Error("down"));
  await expect(withBackup("tutor", call)).rejects.toThrow("down");
  await expect(withBackup("tutor", call)).rejects.toThrow("down");
  expect(call).toHaveBeenCalledTimes(4);
});

it("does not repeat the backup when it is already the chosen model", () => {
  vi.stubEnv("TUTOR_MODEL", "gemini-3.8-flash");
  expect(attemptsFor("tutor")).toHaveLength(1);
});
