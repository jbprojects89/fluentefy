import { describe, expect, it } from "vitest";
import { BANKS } from "../index";
import { difficulty, estimate, nextItem, shouldStop, thetaToLevel } from "../engine";
import { LEVELS, type Response } from "../types";

/** Simulated learner who answers with IRT probability at a true ability. */
function simulate(lang: "en" | "es", trueTheta: number, start: number) {
  const bank = BANKS[lang];
  const responses: Response[] = [];
  let theta = start;
  for (;;) {
    const item = nextItem(bank, responses, theta);
    if (!item) break;
    const p = 0.25 + 0.75 / (1 + Math.exp(-1.7 * 1.6 * (trueTheta - difficulty(item.level))));
    const correct = Math.random() < p;
    responses.push({ itemId: item.id, skill: item.skill, level: item.level, chosen: 0, correct, ms: 0 });
    const e = estimate(responses, start);
    theta = e.theta;
    if (shouldStop(responses, e.se)) break;
  }
  return { theta, n: responses.length };
}

describe("item banks", () => {
  for (const lang of ["en", "es"] as const) {
    it(`${lang}: every level has every skill and valid answers`, () => {
      const bank = BANKS[lang];
      for (const level of LEVELS) {
        for (const skill of ["vocabulary", "grammar", "reading", "listening"]) {
          expect(bank.some((i) => i.level === level && i.skill === skill)).toBe(true);
        }
      }
      for (const i of bank) {
        expect(i.options[i.answer]).toBeTruthy();
        expect(new Set(i.options).size).toBe(i.options.length);
      }
      expect(new Set(bank.map((i) => i.id)).size).toBe(bank.length);
    });
  }
});

describe("adaptive engine", () => {
  it("places simulated learners within one level of their true level most of the time", () => {
    let within1 = 0;
    let exact = 0;
    let total = 0;
    for (const lang of ["en", "es"] as const) {
      for (let lvl = 0; lvl < 6; lvl++) {
        for (let k = 0; k < 40; k++) {
          const trueTheta = lvl + 0.2 + Math.random() * 0.6;
          const start = [0.4, 1.3, 2.5, 3.8][k % 4];
          const { theta } = simulate(lang, trueTheta, start);
          const diff = Math.abs(LEVELS.indexOf(thetaToLevel(theta)) - lvl);
          if (diff <= 1) within1++;
          if (diff === 0) exact++;
          total++;
        }
      }
    }
    console.log(`exact ${(exact / total * 100).toFixed(1)}%, within one level ${(within1 / total * 100).toFixed(1)}%`);
    expect(within1 / total).toBeGreaterThan(0.9);
    expect(exact / total).toBeGreaterThan(0.5);
  });

  it("all-wrong lands at A1 and all-right at C1 or C2", () => {
    const wrong = estimate(LEVELS.map((level) => ({ level, correct: false })), 2.5);
    expect(thetaToLevel(wrong.theta)).toBe("A1");
    const right = estimate(
      [...LEVELS, ...LEVELS].map((level) => ({ level, correct: true })),
      2.5,
    );
    expect(["C1", "C2"]).toContain(thetaToLevel(right.theta));
  });
});
