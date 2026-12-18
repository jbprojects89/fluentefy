import { describe, expect, it } from "vitest";
import { LANGS, pickQuestions, questionBank } from "@/lib/content";
import { CEFR } from "@/lib/curriculum";

describe("question bank", () => {
  for (const l of LANGS) {
    it(`${l.code}: ids are unique and every question can be answered`, () => {
      const bank = questionBank(l.code);
      expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
      for (const q of bank) {
        expect(CEFR).toContain(q.level);
        expect(q.prompt.trim(), q.id).toBeTruthy();
        if (q.kind === "choice") {
          expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
          expect(new Set(q.options).size, `${q.id} has repeated options`).toBe(q.options.length);
          expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
          expect(q.answer, q.id).toBeLessThan(q.options.length);
        }
        if (q.kind === "speak" || q.kind === "type") expect(q.answer.trim(), q.id).toBeTruthy();
      }
    });
    it(`${l.code}: covers pronunciation and speaking`, () => {
      const bank = questionBank(l.code);
      expect(bank.some((q) => q.skill === "pronunciation")).toBe(true);
      expect(bank.some((q) => q.skill === "speaking")).toBe(true);
    });
  }

  it("English has every kind of question for every skill", () => {
    const bank = questionBank("en");
    for (const skill of ["vocab", "grammar", "listening", "pronunciation", "speaking", "reading", "writing"] as const) {
      expect(bank.filter((q) => q.skill === skill).length, skill).toBeGreaterThan(10);
    }
    expect(bank.some((q) => q.kind === "speak" && q.free)).toBe(true);
    expect(bank.some((q) => q.topic === "ditado")).toBe(true);
    expect(bank.some((q) => q.topic === "sílaba tônica")).toBe(true);
    expect(bank.some((q) => q.topic?.startsWith("pares mínimos"))).toBe(true);
  });

  it("exams and lessons never get spoken questions unless asked", () => {
    const qs = pickQuestions("en", { level: "C2", count: 500, seed: "x" });
    expect(qs.some((q) => q.kind === "speak")).toBe(false);
    const spoken = pickQuestions("en", { skill: "speaking", level: "C2", count: 50, seed: "x" });
    expect(spoken.length).toBeGreaterThan(0);
  });
});
