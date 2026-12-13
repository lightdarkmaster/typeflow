import { describe, expect, it } from "vitest";
import { computeStats, computeConsistency, formatDurationMs } from "@/lib/calculations";
import type { WordState } from "@/types/typing";

function w(text: string, typed = ""): WordState {
  return { id: text, text, typed };
}

describe("computeStats", () => {
  it("returns 100% accuracy and 0 wpm for idle/empty input", () => {
    const stats = computeStats([w("hello")], 0, 0, false, []);
    expect(stats.accuracy).toBe(100);
    expect(stats.wpm).toBe(0);
    expect(stats.totalTyped).toBe(0);
  });

  it("calculates WPM from correct chars over elapsed time", () => {
    // "hello" typed correctly (5 chars) in 60s => (5/5)/1min = 1 WPM
    const stats = computeStats([w("hello", "hello")], 0, 60000, true, []);
    expect(stats.wpm).toBe(1);
    expect(stats.accuracy).toBe(100);
    expect(stats.correctChars).toBe(5);
    expect(stats.correctWords).toBe(1);
  });

  it("counts incorrect characters and reduces accuracy", () => {
    // typed "hxllo" for "hello": 4 correct, 1 incorrect
    const stats = computeStats([w("hello", "hxllo")], 0, 30000, true, []);
    expect(stats.correctChars).toBe(4);
    expect(stats.incorrectChars).toBe(1);
    expect(stats.totalTyped).toBe(5);
    expect(stats.accuracy).toBe(80);
    // 4 correct chars / 5 = 0.8 chars per word unit; 0.5 min => 1.6 WPM
    expect(stats.wpm).toBe(1.6);
  });

  it("counts extra characters as incorrect", () => {
    const stats = computeStats([w("hi", "hiii")], 0, 60000, true, []);
    // "h","i" correct, two extras incorrect
    expect(stats.correctChars).toBe(2);
    expect(stats.extraChars).toBe(2);
    expect(stats.incorrectChars).toBe(2);
    expect(stats.totalTyped).toBe(4);
  });

  it("counts missed chars for submitted words as incorrect", () => {
    // first word submitted with only "he" typed, second is current
    const stats = computeStats([w("hello", "he"), w("world", "")], 1, 60000, false, []);
    // "he" => 2 correct, 3 missed; space after submitted word is incorrect because word not exact
    expect(stats.correctChars).toBe(2);
    expect(stats.missedChars).toBe(3);
    expect(stats.incorrectChars).toBe(4); // 3 missed + 1 incorrect space
    expect(stats.totalTyped).toBe(6); // 2 typed + 3 missed + 1 space
    expect(stats.correctWords).toBe(0);
  });

  it("counts space as correct when submitted word is exact", () => {
    const stats = computeStats([w("hello", "hello"), w("world", "wo")], 1, 60000, false, []);
    // "hello" exact (5) + correct space (1) + "wo" (2 correct) = 8 correct
    expect(stats.correctChars).toBe(8);
    expect(stats.incorrectChars).toBe(0);
    expect(stats.correctWords).toBe(1);
  });

  it("does not penalize untyped tail of current word while running", () => {
    const stats = computeStats([w("hello", "he")], 0, 60000, false, []);
    expect(stats.correctChars).toBe(2);
    expect(stats.incorrectChars).toBe(0);
    expect(stats.missedChars).toBe(0);
    expect(stats.totalTyped).toBe(2);
  });

  it("handles finished test on current word without missed-tail penalty", () => {
    const stats = computeStats([w("hello", "hel")], 0, 60000, true, []);
    expect(stats.correctChars).toBe(3);
    expect(stats.incorrectChars).toBe(0);
    expect(stats.missedChars).toBe(0);
  });

  it("computes raw WPM from total typed chars", () => {
    // 5 typed chars in 30 seconds => (5/5)/0.5 = 2 WPM raw
    const stats = computeStats([w("abcde", "axcxe")], 0, 30000, true, []);
    expect(stats.rawWpm).toBe(2);
    expect(stats.wpm).toBe(1.2); // 3 correct /5 /0.5
  });
});

describe("computeConsistency", () => {
  it("returns 100 for empty or single sample", () => {
    expect(computeConsistency([])).toBe(100);
    expect(computeConsistency([50])).toBe(100);
  });

  it("returns 100 for perfectly consistent samples", () => {
    expect(computeConsistency([60, 60, 60, 60])).toBe(100);
  });

  it("returns lower score for inconsistent samples", () => {
    const score = computeConsistency([20, 80, 20, 80]);
    expect(score).toBeLessThan(60);
    expect(score).toBeGreaterThanOrEqual(0);
  });
});

describe("formatDurationMs", () => {
  it("formats seconds and minutes", () => {
    expect(formatDurationMs(5000)).toBe("5s");
    expect(formatDurationMs(65000)).toBe("1m 5s");
  });
});
