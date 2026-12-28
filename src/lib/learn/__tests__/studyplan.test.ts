import { describe, expect, it } from "vitest";
import { CEFR } from "@/lib/curriculum";
import { chairMinutes, consistency, dayPlan, emptyStudy, mondayOf, weekPlan, ymd, MINUTE_OPTIONS, PHASES, type PlanConfig } from "@/lib/learn/studyplan";
import { mergeStudy } from "@/lib/sync/merge";

const cfg = (minutes: PlanConfig["minutes"], restDay: number | null = null): PlanConfig => ({
  minutes, restDay, goal: "", why: "", anchors: { chair: "", busy: "ônibus", free: "" }, createdAt: "2026-01-01",
});
// 2026-12-14 is a Monday.
const day = (offset: number) => new Date(2026, 11, 14 + offset, 9);

describe("study plan", () => {
  it("focused minutes match what the learner chose, every day but the rest day", () => {
    for (const m of MINUTE_OPTIONS) {
      for (let i = 0; i < 7; i++) {
        expect(chairMinutes(dayPlan(cfg(m), "A2", day(i)))).toBe(m);
      }
    }
  });

  it("every day has new vocabulary, a review in free moments and speaking with busy hands", () => {
    for (let i = 0; i < 7; i++) {
      const ids = dayPlan(cfg(30), "A1", day(i)).map((b) => b.id);
      expect(ids).toEqual(expect.arrayContaining(["vocab", "review", "speak"]));
    }
  });

  it("30 minutes follows the 4-pillar week: grammar on weekdays, pronunciation Saturday, free day Sunday", () => {
    const week = weekPlan(cfg(30), "A2", day(2));
    const focus = week.map((d) => d.blocks[1].id);
    expect(focus).toEqual(["grammar", "grammar", "grammar", "grammar", "grammar", "pron", "free"]);
  });

  it("from B1, Tuesday and Thursday become input days", () => {
    const focus = weekPlan(cfg(30), "B1", day(0)).map((d) => d.blocks[1].id);
    expect(focus[1]).toBe("input");
    expect(focus[3]).toBe("input");
  });

  it("rest day keeps only the minimum", () => {
    const blocks = dayPlan(cfg(60, 0), "A2", day(6));
    expect(blocks.map((b) => b.id)).toEqual(["review", "speak"]);
  });

  it("uses the learner's anchors in the instructions", () => {
    const speak = dayPlan(cfg(30), "A2", day(0)).find((b) => b.id === "speak")!;
    expect(speak.what).toContain("ônibus");
  });

  it("mondayOf finds the Monday of the week", () => {
    expect(ymd(mondayOf(day(6)))).toBe("2026-12-14");
    expect(ymd(mondayOf(day(0)))).toBe("2026-12-14");
  });

  it("consistency counts the run, skips rest days and flags a missed yesterday", () => {
    const st = { ...emptyStudy(), config: cfg(30, null), done: { [ymd(day(0))]: ["vocab"], [ymd(day(1))]: ["vocab"], [ymd(day(2))]: ["review"] } };
    expect(consistency(st, day(2)).run).toBe(3);
    expect(consistency(st, day(3)).run).toBe(3); // today still open
    expect(consistency(st, day(4)).missedYesterday).toBe(true);
    const withRest = { ...st, config: cfg(30, day(3).getDay()), done: { ...st.done, [ymd(day(4))]: ["vocab"] } };
    expect(consistency(withRest, day(4)).run).toBe(4);
  });

  it("merging two devices keeps every checkmark and diary day", () => {
    const a = { ...emptyStudy(), config: cfg(30), done: { "2026-12-14": ["vocab"] }, diary: [{ date: "2026-12-14", minutes: 30, newWords: 4, note: "a", energy: 2 as const }] };
    const b = { ...emptyStudy(), config: cfg(45), done: { "2026-12-14": ["review"], "2026-12-15": ["vocab"] }, diary: [{ date: "2026-12-15", minutes: 20, newWords: 3, note: "b", energy: 3 as const }] };
    const m = mergeStudy(b, a)!;
    expect(m.config?.minutes).toBe(45);
    expect(m.done["2026-12-14"].sort()).toEqual(["review", "vocab"]);
    expect(m.diary.map((d) => d.date)).toEqual(["2026-12-15", "2026-12-14"]);
  });
});

describe("natural and create plans", () => {
  const styles = ["natural", "create"] as const;
  it("keep the chosen minutes, the daily habits and unique blocks, at every level", () => {
    for (const style of styles) for (const level of CEFR) for (const m of MINUTE_OPTIONS) for (let i = 0; i < 7; i++) {
      const blocks = dayPlan({ ...cfg(m), style }, level, day(i));
      const ids = blocks.map((b) => b.id);
      expect(chairMinutes(blocks)).toBe(m);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toEqual(expect.arrayContaining(["vocab", "review", "speak"]));
    }
  });

  it("natural leaves grammar out until B1", () => {
    const has = (level: "PRE_A1" | "A2" | "B1") => weekPlan({ ...cfg(60), style: "natural" }, level, day(0)).some((d) => d.blocks.some((b) => b.pillar === "grammar"));
    expect([has("PRE_A1"), has("A2"), has("B1")]).toEqual([false, false, true]);
  });

  it("both have the learner create sentences during the week, even at 15 minutes", () => {
    for (const style of styles) for (const level of CEFR) {
      const ids = weekPlan({ ...cfg(15), style }, level, day(0)).flatMap((d) => d.blocks.map((b) => b.id));
      expect(ids).toContain("create");
    }
  });

  it("every level is in exactly one phase", () => {
    expect(PHASES.flatMap((p) => p.levels)).toEqual([...CEFR]);
  });
});
