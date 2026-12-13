"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { computeStats } from "@/lib/calculations";
import { generateWords } from "@/lib/words";
import type {
  TestConfig,
  TestStatus,
  TypingStats,
  WordState,
} from "@/types/typing";
import { DEFAULT_CONFIG } from "@/types/typing";

interface TestState {
  status: TestStatus;
  config: TestConfig;
  words: WordState[];
  currentWordIndex: number;
  startedAt: number | null;
  endedAt: number | null;
  elapsedMs: number;
  wpmHistory: number[];
  // for sampling once per whole second
  lastSampledSecond: number;
}

type Action =
  | { type: "RESET"; config: TestConfig; words: string[] }
  | { type: "START"; now: number }
  | { type: "TYPE_CHAR"; char: string; now: number }
  | { type: "BACKSPACE" }
  | { type: "SPACE"; now: number }
  | { type: "TICK"; now: number }
  | { type: "FINISH"; now: number }
  | { type: "SET_CONFIG"; config: TestConfig; words: string[] };

function makeWords(words: string[]): WordState[] {
  return words.map((text, i) => ({ id: `w-${i}-${text.slice(0, 8)}`, text, typed: "" }));
}

function initialState(config: TestConfig = DEFAULT_CONFIG): TestState {
  // Use a fixed seed for deterministic prerender/hydration; randomized on mount.
  return {
    status: "idle",
    config,
    words: makeWords(generateWords(config, undefined, 42)),
    currentWordIndex: 0,
    startedAt: null,
    endedAt: null,
    elapsedMs: 0,
    wpmHistory: [],
    lastSampledSecond: -1,
  };
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.dataset.typingInput === "true") return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  if (target.isContentEditable) return true;
  return false;
}

function finishState(state: TestState, now: number): TestState {
  if (state.status === "completed") return state;
  const startedAt = state.startedAt ?? now;
  const elapsedMs = Math.max(0, now - startedAt);
  // capture a final sample
  const stats = computeStats(state.words, state.currentWordIndex, elapsedMs, true, state.wpmHistory);
  const nextHistory = state.wpmHistory.length === 0 ? [stats.wpm] : state.wpmHistory;
  return {
    ...state,
    status: "completed",
    startedAt,
    endedAt: now,
    elapsedMs,
    wpmHistory: nextHistory,
  };
}

function maybeSample(state: TestState, now: number): TestState {
  if (state.status !== "running" || state.startedAt === null) return state;
  const elapsedMs = Math.max(0, now - state.startedAt);
  const second = Math.floor(elapsedMs / 1000);
  if (second <= state.lastSampledSecond) {
    return { ...state, elapsedMs };
  }
  // sample for each missed second (usually 1)
  let history = state.wpmHistory;
  let last = state.lastSampledSecond;
  for (let s = last + 1; s <= second; s++) {
    const ms = s * 1000;
    const stats = computeStats(state.words, state.currentWordIndex, ms, false, history);
    history = [...history, stats.wpm];
    last = s;
  }
  return { ...state, elapsedMs, wpmHistory: history, lastSampledSecond: last };
}

function reducer(state: TestState, action: Action): TestState {
  switch (action.type) {
    case "RESET": {
      return {
        status: "idle",
        config: action.config,
        words: makeWords(action.words),
        currentWordIndex: 0,
        startedAt: null,
        endedAt: null,
        elapsedMs: 0,
        wpmHistory: [],
        lastSampledSecond: -1,
      };
    }

    case "SET_CONFIG": {
      // Only allow config changes when not running (or we reset).
      return {
        status: "idle",
        config: action.config,
        words: makeWords(action.words),
        currentWordIndex: 0,
        startedAt: null,
        endedAt: null,
        elapsedMs: 0,
        wpmHistory: [],
        lastSampledSecond: -1,
      };
    }

    case "START": {
      if (state.status !== "idle") return state;
      return {
        ...state,
        status: "running",
        startedAt: action.now,
        endedAt: null,
        elapsedMs: 0,
        wpmHistory: [],
        lastSampledSecond: -1,
      };
    }

    case "TICK": {
      if (state.status !== "running" || state.startedAt === null) return state;
      const sampled = maybeSample(state, action.now);
      // time mode end condition
      if (state.config.mode === "time") {
        const limitMs = state.config.duration * 1000;
        if (sampled.elapsedMs >= limitMs) {
          return finishState({ ...sampled, elapsedMs: limitMs }, state.startedAt + limitMs);
        }
      }
      return sampled;
    }

    case "FINISH": {
      if (state.status === "idle") {
        // finishing an idle test shouldn't happen, but be safe
        return { ...state, status: "completed", startedAt: action.now, endedAt: action.now, elapsedMs: 0 };
      }
      return finishState(maybeSample(state, action.now), action.now);
    }

    case "TYPE_CHAR": {
      if (state.status === "completed") return state;
      const now = action.now;
      let next = state;
      if (next.status === "idle") {
        next = { ...next, status: "running", startedAt: now, endedAt: null, elapsedMs: 0, wpmHistory: [], lastSampledSecond: -1 };
      }
      if (next.status !== "running") return next;
      // If time is already up, finish.
      if (next.config.mode === "time" && next.startedAt !== null) {
        const elapsed = now - next.startedAt;
        if (elapsed >= next.config.duration * 1000) {
          return finishState({ ...next, elapsedMs: next.config.duration * 1000 }, next.startedAt + next.config.duration * 1000);
        }
      }

      const idx = next.currentWordIndex;
      const word = next.words[idx];
      if (!word) return next;

      // Prevent typing way beyond the word (allow some extras for feedback, cap at +20)
      const maxLen = word.text.length + 20;
      if (word.typed.length >= maxLen) return next;

      const newTyped = word.typed + action.char;
      const newWords = next.words.slice();
      newWords[idx] = { ...word, typed: newTyped };

      let nextState: TestState = { ...next, words: newWords };

      // Word mode completion: if this is the last word and it was typed exactly correctly, finish.
      if (next.config.mode === "words") {
        const isLastWord = idx === next.words.length - 1;
        if (isLastWord && newTyped === word.text) {
          nextState = maybeSample(nextState, now);
          return finishState(nextState, now);
        }
      }

      return maybeSample(nextState, now);
    }

    case "BACKSPACE": {
      if (state.status !== "running") return state;
      const idx = state.currentWordIndex;
      const word = state.words[idx];
      if (!word) return state;

      if (word.typed.length > 0) {
        const newWords = state.words.slice();
        newWords[idx] = { ...word, typed: word.typed.slice(0, -1) };
        return { ...state, words: newWords };
      }

      // At start of current word: move back to previous word if it was incorrect.
      if (idx > 0) {
        const prev = state.words[idx - 1];
        if (prev.typed !== prev.text) {
          // move back and remove one char from previous (so user can correct)
          const newWords = state.words.slice();
          newWords[idx - 1] = { ...prev, typed: prev.typed.slice(0, -1) };
          return { ...state, words: newWords, currentWordIndex: idx - 1 };
        }
      }
      return state;
    }

    case "SPACE": {
      if (state.status !== "running") return state;
      const idx = state.currentWordIndex;
      const word = state.words[idx];
      if (!word) return state;
      // Don't advance on empty input.
      if (word.typed.length === 0) return state;

      const nextIndex = idx + 1;
      const now = action.now;

      // If this was the last word in words mode, finish.
      if (state.config.mode === "words" && nextIndex >= state.words.length) {
        const sampled = maybeSample(state, now);
        return finishState({ ...sampled, currentWordIndex: idx }, now);
      }

      // In time mode, if we're at the end of the word list, generate more words.
      let words = state.words;
      if (nextIndex >= words.length) {
        if (state.config.mode === "time") {
          const extra = generateWords(state.config, 30);
          words = [...words, ...makeWords(extra)];
        } else {
          // words mode but somehow past end
          const sampled = maybeSample(state, now);
          return finishState({ ...sampled, currentWordIndex: idx }, now);
        }
      }

      const nextState: TestState = {
        ...state,
        words,
        currentWordIndex: nextIndex,
      };
      return maybeSample(nextState, now);
    }

    default:
      return state;
  }
}

export interface UseTypingTestResult {
  state: TestState;
  stats: TypingStats;
  timeLeft: number; // seconds (for time mode)
  restart: () => void;
  setConfig: (patch: Partial<TestConfig>) => void;
  applyConfig: (config: TestConfig) => void;
  finish: () => void;
  handleKeyDown: (e: KeyboardEvent) => void;
}

export function useTypingTest(initialConfig: TestConfig = DEFAULT_CONFIG): UseTypingTestResult {
  const [state, dispatch] = useReducer(reducer, initialConfig, initialState);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Randomize initial words on mount (avoids Math.random during prerender).
  const didMountRandomizeRef = useRef(false);
  useEffect(() => {
    if (didMountRandomizeRef.current) return;
    didMountRandomizeRef.current = true;
    const s = stateRef.current;
    if (s.status === "idle" && s.startedAt === null) {
      dispatch({ type: "RESET", config: s.config, words: generateWords(s.config) });
    }
  }, []);

  // Timer tick (1Hz). Elapsed time is computed from timestamps; keystrokes also update elapsed.
  useEffect(() => {
    if (state.status !== "running") return;
    const id = window.setInterval(() => {
      dispatch({ type: "TICK", now: Date.now() });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.status]);

  // Immediate tick when running starts.
  useEffect(() => {
    if (state.status === "running") {
      dispatch({ type: "TICK", now: Date.now() });
    }
  }, [state.status]);

  // Catch up when tab becomes visible again (intervals may be throttled in background).
  useEffect(() => {
    if (state.status !== "running") return;
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        dispatch({ type: "TICK", now: Date.now() });
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [state.status]);

  const restart = useCallback(() => {
    const s = stateRef.current;
    dispatch({ type: "RESET", config: s.config, words: generateWords(s.config) });
  }, []);

  const applyConfig = useCallback((config: TestConfig) => {
    dispatch({ type: "SET_CONFIG", config, words: generateWords(config) });
  }, []);

  const setConfig = useCallback((patch: Partial<TestConfig>) => {
    const s = stateRef.current;
    const next: TestConfig = { ...s.config, ...patch };
    // normalize: if mode is words, duration irrelevant etc. but keep values
    dispatch({ type: "SET_CONFIG", config: next, words: generateWords(next) });
  }, []);

  const finish = useCallback(() => {
    dispatch({ type: "FINISH", now: Date.now() });
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const s = stateRef.current;

    // Ignore when typing in inputs/dialog controls
    if (isEditableTarget(e.target)) return;

    // Shortcuts
    if (e.key === "Escape") {
      e.preventDefault();
      const freshWords = generateWords(s.config);
      dispatch({ type: "RESET", config: s.config, words: freshWords });
      return;
    }

    // Tab+Enter restart is handled at a higher level (needs key combo tracking)
    // but handle Enter on results screen to restart.
    if (e.key === "Enter" && s.status === "completed") {
      e.preventDefault();
      dispatch({ type: "RESET", config: s.config, words: generateWords(s.config) });
      return;
    }

    // Don't interfere with browser shortcuts
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (s.status === "completed") return;

    if (e.key === "Backspace") {
      e.preventDefault();
      dispatch({ type: "BACKSPACE" });
      return;
    }

    if (e.key === " ") {
      e.preventDefault();
      dispatch({ type: "SPACE", now: Date.now() });
      return;
    }

    // Printable characters
    if (e.key.length === 1) {
      e.preventDefault();
      dispatch({ type: "TYPE_CHAR", char: e.key, now: Date.now() });
      return;
    }
  }, []);

  const stats = useMemo(() => {
    return computeStats(
      state.words,
      state.currentWordIndex,
      state.elapsedMs,
      state.status === "completed",
      state.wpmHistory,
    );
  }, [state.words, state.currentWordIndex, state.elapsedMs, state.status, state.wpmHistory]);

  const timeLeft = useMemo(() => {
    if (state.config.mode !== "time") return state.config.duration;
    const totalMs = state.config.duration * 1000;
    const remaining = Math.max(0, totalMs - state.elapsedMs);
    return remaining / 1000;
  }, [state.config.mode, state.config.duration, state.elapsedMs]);

  return {
    state,
    stats,
    timeLeft,
    restart,
    setConfig,
    applyConfig,
    finish,
    handleKeyDown,
  };
}

export function isEditableTargetElement(target: EventTarget | null): boolean {
  return isEditableTarget(target);
}
