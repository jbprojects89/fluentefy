import { describe, expect, it } from "vitest";
import { CEFR } from "@/lib/curriculum";
import { LANG_CODES, levelIndex } from "@/lib/content";
import { bare, pickChunks, ROUND, tellingSeconds, tonesFor } from "@/lib/learn/create";

describe("create and speak round", () => {
  it("has a full round of different chunks in every language and level", () => {
    for (const lang of LANG_CODES) for (const level of CEFR) {
      const c = pickChunks(lang, level, "x");
      expect(new Set(c.map((p) => p.t)).size).toBe(ROUND);
    }
  });

  it("never gives English chunks above the learner's level", () => {
    for (const level of CEFR) for (const p of pickChunks("en", level, "y")) expect(levelIndex(p.level)).toBeLessThanOrEqual(levelIndex(level));
  });

  it("changes with the seed", () => {
    const sets = ["1", "2", "3", "4"].map((x) => pickChunks("en", "A1", x).map((p) => p.t).join());
    expect(new Set(sets).size).toBeGreaterThan(1);
  });

  it("drops the ellipsis, starts neutral and gives less time each telling", () => {
    expect(bare("I'd like…")).toBe("I'd like");
    expect(tonesFor("a")[0]).toBe("normal");
    expect(new Set(tonesFor("a")).size).toBe(3);
    for (const l of CEFR) { const [a, b, c] = tellingSeconds(l); expect(a > b && b > c).toBe(true); }
  });
});
