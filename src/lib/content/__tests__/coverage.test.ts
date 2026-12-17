import { describe, expect, it } from "vitest";
import { LANGS, PACKS, THEMES, units } from "@/lib/content";
import { SCENARIOS } from "@/lib/learn/scenarios";
import { TUTORS, tutorFor, tutorsFor } from "@/lib/tutors";

/** Guards against "half-present" features: every unit of every language must be complete. */
describe("course coverage", () => {
  for (const l of LANGS) {
    const p = PACKS[l.code];
    it(`${l.code}: every theme is a unit with phrases, a scene and something to say aloud`, () => {
      const list = units(l.code);
      expect(list.map((u) => u.theme).sort()).toEqual(THEMES.map((t) => t.id).sort());
      for (const u of list) {
        expect(p.dialogues.some((d) => d.theme === u.theme), `${l.code}/${u.theme} has no scene`).toBe(true);
        expect(u.phrases.length).toBeGreaterThan(0);
      }
    });
    it(`${l.code}: scenes are well formed`, () => {
      const ids = new Set<string>();
      for (const d of p.dialogues) {
        expect(ids.has(d.id), `duplicate ${d.id}`).toBe(false);
        ids.add(d.id);
        expect(d.lines.length).toBeGreaterThanOrEqual(4);
        for (const line of d.lines) {
          expect(line.t.trim() && line.pt.trim()).toBeTruthy();
          if (l.script === "cjk") expect(line.rom, `${d.id}: missing romanization`).toBeTruthy();
        }
      }
    });
    it(`${l.code}: has a native tutor`, () => {
      expect(tutorsFor(l.code).length).toBeGreaterThan(0);
      expect(tutorFor(l.code).lang).toBe(l.code);
      expect(tutorFor(l.code, "nobody").lang).toBe(l.code);
    });
  }

  it("every unit theme has a tutor conversation scenario", () => {
    for (const t of THEMES) expect(SCENARIOS.some((s) => s.theme === t.id), t.id).toBe(true);
  });

  it("tutors have unique ids and complete lines", () => {
    expect(new Set(TUTORS.map((t) => t.id)).size).toBe(TUTORS.length);
    for (const t of TUTORS) {
      expect(t.lines.right.length).toBeGreaterThan(0);
      expect(t.lines.wrong.length).toBeGreaterThan(0);
      expect(t.speech.slice(0, 2)).toBe(t.lang);
    }
  });
});
