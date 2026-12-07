import { describe, expect, it } from "vitest";
import { initialState, type LearnerState } from "@/lib/learn/store";
import { mergeDoc, mergeLearner, mergePrefs } from "../merge";

function profile(patch: Partial<LearnerState>): LearnerState {
  return { ...initialState("es", "A1"), cards: [], ...patch };
}

describe("mergeLearner", () => {
  it("keeps everything learned on both devices", () => {
    const phone = profile({
      xp: 120,
      lessonsDone: ["es-food"],
      chat: [{ id: "a", role: "user", text: "hola", at: 1 }],
      cards: [{ id: "c1", front: "hola", back: "oi", cefr: "A1", origin: "SEED", ease: 2.5, interval: 3, reps: 2, lapses: 0, due: 10, createdAt: 1, lastReviewedAt: 500 }],
    });
    const web = profile({
      xp: 90,
      level: "A2",
      lessonsDone: ["es-travel"],
      chat: [{ id: "b", role: "tutor", text: "¡Hola!", at: 2 }],
      cards: [
        { id: "c1", front: "hola", back: "oi", cefr: "A1", origin: "SEED", ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 5, createdAt: 1, lastReviewedAt: 100 },
        { id: "c2", front: "gracias", back: "obrigado", cefr: "A1", origin: "SEED", ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, createdAt: 2 },
      ],
    });
    const m = mergeLearner(phone, web);
    expect(m.xp).toBe(120);
    expect(m.level).toBe("A2");
    expect(m.lessonsDone.sort()).toEqual(["es-food", "es-travel"]);
    expect(m.chat.map((c) => c.id)).toEqual(["a", "b"]);
    expect(m.cards).toHaveLength(2);
    expect(m.cards.find((c) => c.id === "c1")!.interval).toBe(3); // most recently reviewed copy wins
  });

  it("never lowers a level status", () => {
    const a = profile({});
    const b = profile({});
    b.progress.A1 = { ...b.progress.A1, status: "PASSED", examScore: 90 };
    const m = mergeLearner(a, b);
    expect(m.progress.A1.status).toBe("PASSED");
    expect(m.progress.A1.examScore).toBe(90);
  });
});

describe("mergePrefs", () => {
  it("unions languages and keeps the higher XP per day", () => {
    const m = mergePrefs(
      { lang: "fr", started: ["fr"], dailyGoalXp: 50, xpByDay: { "2026-12-07": 30 } },
      { lang: "en", started: ["en"], dailyGoalXp: 80, xpByDay: { "2026-12-07": 40, "2026-12-06": 10 } },
    );
    expect(m.lang).toBe("fr");
    expect(m.started.sort()).toEqual(["en", "fr"]);
    expect(m.xpByDay).toEqual({ "2026-12-07": 40, "2026-12-06": 10 });
  });
});

describe("mergeDoc", () => {
  it("uses the newer copy for placement results", () => {
    expect(mergeDoc("fluente.placement.en", { data: { level: "B1" }, at: 5 }, { data: { level: "A2" }, at: 9 })).toEqual({ level: "A2" });
  });
});
