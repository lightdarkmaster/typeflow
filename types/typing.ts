export type TestMode = "time" | "words";

export type TimeDuration = 10 | 15 | 30 | 60 | 120;
export type WordCount = 10 | 25 | 50 | 100;

export type WordCategory =
  | "common"
  | "advanced"
  | "random"
  | "numbers"
  | "punctuation"
  | "mixed";

export type TestStatus = "idle" | "running" | "completed";

export type CaretStyle = "line" | "block" | "underline";

export type ThemeMode = "dark" | "light";

export type CharStatus = "pending" | "correct" | "incorrect" | "extra";

export interface TypedChar {
  char: string;
  status: CharStatus;
}

export interface WordState {
  id: string;
  text: string;
  typed: string; // what the user typed for this word
}

export interface TestConfig {
  mode: TestMode;
  duration: TimeDuration;
  wordCount: WordCount;
  category: WordCategory;
  punctuation: boolean;
  numbers: boolean;
}

export interface AppearanceSettings {
  theme: ThemeMode;
  accentColor: string;
  fontFamily: "mono" | "sans";
  fontSize: "sm" | "md" | "lg" | "xl";
  typingWidth: "narrow" | "medium" | "wide";
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  soundEffects: boolean;
}

export interface BehaviorSettings {
  showLiveWpm: boolean;
  showLiveAccuracy: boolean;
  highlightIncorrect: boolean;
  allowBackspace: boolean;
  punctuation: boolean;
  numbers: boolean;
}

export interface Settings {
  appearance: AppearanceSettings;
  behavior: BehaviorSettings;
  defaults: {
    mode: TestMode;
    duration: TimeDuration;
    wordCount: WordCount;
    category: WordCategory;
  };
}

export interface TypingStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  totalTyped: number;
  correctWords: number;
  totalWords: number;
  elapsedMs: number;
  consistency: number;
  wpmHistory: number[];
}

export interface WpmPoint {
  second: number;
  wpm: number;
  raw: number;
}

export const DEFAULT_CONFIG: TestConfig = {
  mode: "time",
  duration: 30,
  wordCount: 25,
  category: "common",
  punctuation: false,
  numbers: false,
};

export const DEFAULT_SETTINGS: Settings = {
  appearance: {
    theme: "dark",
    accentColor: "#e2b714",
    fontFamily: "mono",
    fontSize: "lg",
    typingWidth: "medium",
    caretStyle: "line",
    smoothCaret: true,
    soundEffects: false,
  },
  behavior: {
    showLiveWpm: true,
    showLiveAccuracy: true,
    highlightIncorrect: true,
    allowBackspace: true,
    punctuation: false,
    numbers: false,
  },
  defaults: {
    mode: "time",
    duration: 30,
    wordCount: 25,
    category: "common",
  },
};
