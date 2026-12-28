import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync(new URL("../../../app/globals.css", import.meta.url), "utf8");

// An infinite animation squeezed to 0.01ms lands on a random phase every frame, so the characters shake.
it("stops looping animations when the device asks for reduced motion", () => {
  const block = css.slice(css.indexOf("prefers-reduced-motion: reduce"), css.indexOf("@layer components"));
  expect(block).toContain("animation-iteration-count: 1 !important");
});
