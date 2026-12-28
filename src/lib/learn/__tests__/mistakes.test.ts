import { describe, expect, it } from "vitest";
import { questionBank } from "@/lib/content";
import { sameAnswer } from "@/lib/content/answers";
import { MASTERED, addMistake, dismissMistake, dueMistakes, fromCorrection, fromQuestion, isMastered, mergeMistakes, passMistake, patterns, prune, toQuestion, tutorFocus, type Mistake } from "../mistakes";

const DAY = 86_400_000;
const T = 1_800_000_000_000;
const fix = (original: string, correction: string, topic = "artigos", now = T) => fromCorrection({ original, correction, topic }, now)!;
const gap = questionBank("en").find((q) => q.kind === "choice" && q.prompt === "She ___ a teacher.")!;

describe("mistake schedule", () => {
  it("returns after 1, 3 and 7 days and is mastered on the 4th correct answer", () => {
    let list = [fix("I have 30 years", "I am 30 years old")];
    const id = list[0].id;
    let now = T;
    for (const days of [1, 3, 7]) {
      list = passMistake(list, id, now);
      expect(list[0].due).toBe(now + days * DAY);
      expect(dueMistakes(list, now)).toHaveLength(0);
      expect(passMistake(list, id, now)).toBe(list); // answering early does not count
      now = list[0].due;
    }
    list = passMistake(list, id, now);
    expect(list[0].stage).toBe(MASTERED);
    expect(isMastered(list[0])).toBe(true);
    expect(dueMistakes(list, now + 100 * DAY)).toHaveLength(0);
  });

  it("goes back to the start and counts again when repeated", () => {
    let list = passMistake([fix("a apple", "an apple")], fix("a apple", "an apple").id, T);
    list = addMistake(list, fix("A apple!", "An apple", "artigos", T + DAY));
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ count: 2, stage: 0, createdAt: T });
  });
});

describe("what goes in the notebook", () => {
  it("shows a gap exercise as full sentences and asks the same question again", () => {
    const m = fromQuestion(gap, "are", T);
    expect(m.original).toBe("She are a teacher.");
    expect(m.correction).toBe("She is a teacher.");
    expect(m.topic).toBe("verb to be");
    const again = toQuestion(m, "en");
    expect(fromQuestion(again, "am", T).id).toBe(m.id);
  });

  it("writes the zero article as no word at all", () => {
    const zero = questionBank("en").find((q) => q.kind === "choice" && q.options[q.answer] === "—" && q.prompt.startsWith("___"))!;
    const m = fromQuestion(zero, "The", T);
    expect(m.correction).not.toMatch(/—|_/);
    expect(m.correction).toMatch(/^[A-Z]/);
  });

  it("ignores corrections that only change case or punctuation", () => {
    expect(fromCorrection({ original: "hello", correction: "Hello!", topic: "pontuação" })).toBeNull();
  });

  it("turns teacher corrections into exercises whose answer is the correction", () => {
    expect(toQuestion(fix("I have 30 years", "I am 30"), "en").kind).toBe("type");
    const order = toQuestion(fix("Yesterday I go to the beach with friends", "Yesterday I went to the beach with friends"), "en");
    expect(order.kind === "order" && [...order.words].sort()).toEqual("Yesterday I went to the beach with friends".split(" ").sort());
    const cjk = toQuestion(fix("私は学生だです", "私は学生です"), "ja");
    expect(cjk.kind === "choice" && cjk.options[cjk.answer]).toBe("私は学生です");
  });

  it("groups by topic and tells the teacher the most repeated ones", () => {
    let list: Mistake[] = [];
    for (const m of [fix("a apple", "an apple"), fix("a apple", "an apple"), fix("in Monday", "on Monday", "preposições")]) list = addMistake(list, m);
    expect(patterns(list).map((p) => [p.topic, p.errors])).toEqual([["artigos", 2], ["preposições", 1]]);
    expect(tutorFocus(list, 1)).toEqual([{ original: "a apple", correction: "an apple", topic: "artigos" }]);
  });

  it("drops mastered entries first when full", () => {
    const old = Array.from({ length: 250 }, (_, i) => fix(`x${i}`, `y${i}`, "t", T + i));
    const list = prune([{ ...fix("m", "n", "t", T + 999), stage: MASTERED }, ...old]);
    expect(list).toHaveLength(250);
    expect(list.some(isMastered)).toBe(false);
  });
});

describe("mergeMistakes", () => {
  it("keeps the latest state, and a removed mistake stays removed", () => {
    const a = fix("a apple", "an apple");
    const b = fix("in Monday", "on Monday");
    const phone = dismissMistake([a], a.id, T + 5);
    const m = mergeMistakes([a, b], phone)!;
    expect(m).toHaveLength(2);
    expect(m.find((x) => x.id === a.id)!.dismissed).toBe(true);
    expect(mergeMistakes(undefined, [a])).toEqual([a]);
  });
});

describe("sameAnswer", () => {
  it("accepts English contractions written in full, both ways", () => {
    expect(sameAnswer("I am tired", "I'm tired.", "en")).toBe(true);
    expect(sameAnswer("I can’t go", "I cannot go", "en")).toBe(true);
    expect(sameAnswer("She doesn't know", "She does not know", "en")).toBe(true);
    expect(sameAnswer("He go", "He goes", "en")).toBe(false);
    expect(sameAnswer("I am", "I'm", "")).toBe(false);
  });
});
