import type { TypingStats, WordState } from "@/types/typing";

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function round0(n: number): number {
  return Math.round(n);
}

/**
 * Compute character-level stats from word states.
 *
 * Model:
 * - A word is "submitted" when the user pressed space to leave it (i.e. its index < currentWordIndex).
 * - The current word is the one at currentWordIndex.
 * - For submitted words: every target character is accounted for (typed correct, typed incorrect, or missed).
 *   Extra typed characters beyond the target are incorrect extras. The space that submitted the word
 *   counts as a correct typed char only if the word was exactly correct; otherwise it counts as an incorrect typed char.
 * - For the current word while running: only characters the user actually typed are scored (no penalty for untyped tail).
 * - For the current word when the test finished: same as running (no penalty for untyped tail), unless the word was submitted.
 * - Untouched future words are ignored.
 */
export function computeStats(
  words: WordState[],
  currentWordIndex: number,
  elapsedMs: number,
  isFinished: boolean,
  wpmHistory: number[] = [],
): TypingStats {
  let correctChars = 0;
  let incorrectChars = 0;
  let extraChars = 0;
  let missedChars = 0;
  let correctWords = 0;
  let totalTyped = 0;

  const safeIndex = clamp(currentWordIndex, 0, Math.max(0, words.length - 1));

  for (let i = 0; i < words.length; i++) {
    const { text: target, typed } = words[i];
    const isSubmitted = i < safeIndex || (isFinished && i < safeIndex);
    const isCurrent = i === safeIndex;
    const hasTyped = typed.length > 0;

    if (!isSubmitted && !(isCurrent && (hasTyped || isFinished))) {
      // Future untouched word.
      continue;
    }

    if (isSubmitted) {
      // Score the full target.
      const compareLen = Math.min(typed.length, target.length);
      for (let j = 0; j < compareLen; j++) {
        totalTyped++;
        if (typed[j] === target[j]) correctChars++;
        else incorrectChars++;
      }
      if (typed.length < target.length) {
        const missed = target.length - typed.length;
        missedChars += missed;
        incorrectChars += missed;
        totalTyped += missed;
      } else if (typed.length > target.length) {
        const extras = typed.length - target.length;
        extraChars += extras;
        incorrectChars += extras;
        totalTyped += extras;
      }

      const exact = typed === target;
      if (exact) correctWords++;

      // Space between submitted word and next word.
      if (i < words.length - 1) {
        totalTyped++;
        if (exact) correctChars++;
        else incorrectChars++;
      }
    } else if (isCurrent) {
      // Active word (running or finished-at-current without submission).
      const compareLen = Math.min(typed.length, target.length);
      for (let j = 0; j < compareLen; j++) {
        totalTyped++;
        if (typed[j] === target[j]) correctChars++;
        else incorrectChars++;
      }
      if (typed.length > target.length) {
        const extras = typed.length - target.length;
        extraChars += extras;
        incorrectChars += extras;
        totalTyped += extras;
      }
      // No missed-tail penalty for active word.
      if (typed === target) {
        correctWords++;
      }
    }
  }

  const elapsedMinutes = elapsedMs / 60000;
  const wpm = elapsedMinutes > 0 ? (correctChars / 5) / elapsedMinutes : 0;
  const rawWpm = elapsedMinutes > 0 ? (totalTyped / 5) / elapsedMinutes : 0;
  const accuracy = totalTyped > 0 ? (correctChars / totalTyped) * 100 : 100;

  return {
    wpm: round1(Math.max(0, wpm)),
    rawWpm: round1(Math.max(0, rawWpm)),
    accuracy: round1(clamp(accuracy, 0, 100)),
    correctChars,
    incorrectChars,
    extraChars,
    missedChars,
    totalTyped,
    correctWords,
    totalWords: words.length,
    elapsedMs,
    consistency: computeConsistency(wpmHistory),
    wpmHistory: [...wpmHistory],
  };
}

export function computeConsistency(history: number[]): number {
  const samples = history.filter((n) => Number.isFinite(n) && n >= 0);
  if (samples.length < 2) return 100;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  if (mean === 0) return 100;
  const variance = samples.reduce((acc, v) => acc + (v - mean) ** 2, 0) / samples.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;
  const score = clamp((1 - cv) * 100, 0, 100);
  return round0(score);
}

export function formatTimeSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m <= 0) return String(s);
  return `${m}:${String(rem).padStart(2, "0")}`;
}

export function formatDurationMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m <= 0) return `${s}s`;
  return `${m}m ${s}s`;
}
