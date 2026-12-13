import { describe, expect, it } from "vitest";
import { generateWords, estimateWordCount } from "@/lib/words";
import { DEFAULT_CONFIG } from "@/types/typing";

describe("generateWords", () => {
  it("generates the requested number of words for word mode", () => {
    const words = generateWords({ ...DEFAULT_CONFIG, mode: "words", wordCount: 25 }, undefined, 123);
    expect(words).toHaveLength(25);
    expect(words.every((w) => w.length > 0)).toBe(true);
  });

  it("generates enough words for time mode", () => {
    const words = generateWords({ ...DEFAULT_CONFIG, mode: "time", duration: 10 }, undefined, 123);
    expect(words.length).toBeGreaterThanOrEqual(estimateWordCount(10));
  });

  it("is deterministic with a seed", () => {
    const a = generateWords({ ...DEFAULT_CONFIG, category: "common" }, 20, 99);
    const b = generateWords({ ...DEFAULT_CONFIG, category: "common" }, 20, 99);
    expect(a).toEqual(b);
  });

  it("supports numbers category", () => {
    const words = generateWords({ ...DEFAULT_CONFIG, category: "numbers" }, 20, 1);
    expect(words).toHaveLength(20);
    expect(words.every((w) => /^[0-9]+$/.test(w))).toBe(true);
  });
});
