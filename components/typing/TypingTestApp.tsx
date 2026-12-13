"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TypingToolbar } from "@/components/typing/TypingToolbar";
import { TypingArea } from "@/components/typing/TypingArea";
import { LiveStats } from "@/components/typing/LiveStats";
import { ResultsScreen } from "@/components/results/ResultsScreen";
import { SettingsDialog } from "@/components/settings/SettingsDialog";
import { useTypingTest } from "@/hooks/useTypingTest";
import { DEFAULT_CONFIG, DEFAULT_SETTINGS } from "@/types/typing";
import type { Settings, TestConfig } from "@/types/typing";

export function TypingTestApp() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const initialConfig: TestConfig = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      mode: DEFAULT_SETTINGS.defaults.mode,
      duration: DEFAULT_SETTINGS.defaults.duration,
      wordCount: DEFAULT_SETTINGS.defaults.wordCount,
      category: DEFAULT_SETTINGS.defaults.category,
    }),
    [],
  );

  const {
    state,
    stats,
    timeLeft,
    restart,
    setConfig,
    handleKeyDown,
  } = useTypingTest(initialConfig);

  const tabPressedRef = useRef(false);
  const tabTimeoutRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.dataset.theme = settings.appearance.theme;
  }, [settings.appearance.theme]);

  // Apply accent color
  useEffect(() => {
    document.documentElement.style.setProperty("--accent", settings.appearance.accentColor);
    document.documentElement.style.setProperty("--caret", settings.appearance.accentColor);
    // soft accent
    const hex = settings.appearance.accentColor.replace("#", "");
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if ([r, g, b].every((n) => Number.isFinite(n))) {
      document.documentElement.style.setProperty("--accent-soft", `rgba(${r}, ${g}, ${b}, 0.14)`);
    }
  }, [settings.appearance.accentColor]);

  const handleConfigChange = useCallback(
    (patch: Partial<TestConfig>) => {
      setConfig(patch);
      // also keep defaults in sync? No - settings.defaults are separate. Config is live.
      setTimeout(() => containerRef.current?.focus(), 0);
    },
    [setConfig],
  );

  // Sync punctuation/numbers settings into config (resets test when changed)
  const prevPunctNumRef = useRef({ punctuation: settings.behavior.punctuation, numbers: settings.behavior.numbers });
  useEffect(() => {
    const prev = prevPunctNumRef.current;
    if (prev.punctuation !== settings.behavior.punctuation || prev.numbers !== settings.behavior.numbers) {
      prevPunctNumRef.current = { punctuation: settings.behavior.punctuation, numbers: settings.behavior.numbers };
      handleConfigChange({ punctuation: settings.behavior.punctuation, numbers: settings.behavior.numbers });
    }
  }, [settings.behavior.punctuation, settings.behavior.numbers, handleConfigChange]);

  // Global key handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Don't handle when settings dialog is open (let dialog handle its own keys)
      if (settingsOpen) {
        if (e.key === "Escape") {
          // allow dialog to close via its own handler; don't reset test
          return;
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTypingInput = target?.dataset?.typingInput === "true";
      const isEditable =
        !isTypingInput &&
        (tag === "input" ||
          tag === "textarea" ||
          tag === "select" ||
          !!target?.isContentEditable);
      if (isEditable) return;

      // Tab+Enter restart
      if (e.key === "Tab") {
        e.preventDefault();
        tabPressedRef.current = true;
        if (tabTimeoutRef.current) window.clearTimeout(tabTimeoutRef.current);
        tabTimeoutRef.current = window.setTimeout(() => {
          tabPressedRef.current = false;
        }, 1500);
        return;
      }

      if (e.key === "Enter" && tabPressedRef.current) {
        e.preventDefault();
        tabPressedRef.current = false;
        if (tabTimeoutRef.current) window.clearTimeout(tabTimeoutRef.current);
        restart();
        return;
      }

      // Any other key clears the tab state (except modifiers)
      if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) {
        tabPressedRef.current = false;
      }

      // Respect backspace setting
      if (e.key === "Backspace" && !settings.behavior.allowBackspace) {
        e.preventDefault();
        return;
      }

      handleKeyDown(e);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (tabTimeoutRef.current) window.clearTimeout(tabTimeoutRef.current);
    };
  }, [handleKeyDown, restart, settingsOpen, settings.behavior.allowBackspace]);

  // Keep focus on the typing area
  const focusTyping = useCallback(() => {
    // Don't steal focus from settings/dialog inputs
    if (settingsOpen) return;
    const active = document.activeElement as HTMLElement | null;
    const tag = active?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || active?.isContentEditable) return;
    containerRef.current?.focus();
  }, [settingsOpen]);

  useEffect(() => {
    focusTyping();
  }, [focusTyping, state.status]);


  const handleRestart = useCallback(() => {
    restart();
    setTimeout(() => containerRef.current?.focus(), 0);
  }, [restart]);

  const handleOpenSettings = useCallback(() => setSettingsOpen(true), []);
  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
    setTimeout(() => containerRef.current?.focus(), 0);
  }, []);

  const updateSettings = useCallback((updater: (prev: Settings) => Settings) => {
    setSettings(updater);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setSettings((s) => ({
      ...s,
      appearance: {
        ...s.appearance,
        theme: s.appearance.theme === "dark" ? "light" : "dark",
      },
    }));
  }, []);

  const isFinished = state.status === "completed";
  const isRunning = state.status === "running";

  return (
    <MotionConfig reducedMotion="user">
    <div
      className="flex min-h-[100dvh] flex-col"
      onClick={() => {
        if (!settingsOpen) focusTyping();
      }}
    >
      <Header
        onOpenSettings={handleOpenSettings}
        onRestart={handleRestart}
        theme={settings.appearance.theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 flex-col justify-center py-4 sm:py-8">
          <AnimatePresence mode="wait">
            {!isFinished ? (
              <motion.div
                key="test"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex flex-col gap-8"
              >
                <div className="flex flex-col items-center gap-6">
                  <TypingToolbar
                    config={state.config}
                    onChange={handleConfigChange}
                    disabled={isRunning}
                    visible={!isRunning}
                  />

                  <LiveStats
                    stats={stats}
                    timeLeft={timeLeft}
                    mode={state.config.mode}
                    status={state.status}
                    showWpm={settings.behavior.showLiveWpm}
                    showAccuracy={settings.behavior.showLiveAccuracy}
                  />
                </div>

                <TypingArea
                  words={state.words}
                  currentWordIndex={state.currentWordIndex}
                  status={state.status}
                  caretStyle={settings.appearance.caretStyle}
                  smoothCaret={settings.appearance.smoothCaret}
                  fontSize={settings.appearance.fontSize}
                  typingWidth={settings.appearance.typingWidth}
                  fontFamily={settings.appearance.fontFamily}
                  highlightIncorrect={settings.behavior.highlightIncorrect}
                  containerRef={containerRef}
                />

                <div className="mt-2 flex flex-col items-center gap-3 text-center">
                  <div className="flex items-center gap-2 text-xs tracking-wide text-muted">
                    <span className="inline-flex items-center rounded border border-border bg-surface/60 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                      tab
                    </span>
                    <span className="text-muted-2">+</span>
                    <span className="inline-flex items-center rounded border border-border bg-surface/60 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                      enter
                    </span>
                    <span className="ml-1 text-muted">restart test</span>
                  </div>
                  <p className="text-xs text-muted-2">
                    {state.status === "idle"
                      ? "Start typing to begin the test."
                      : "Focus stays on the test. Press Esc to reset."}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <ResultsScreen
                  stats={stats}
                  config={state.config}
                  onRestart={handleRestart}
                  onRepeatSame={() => {
                    handleRestart();
                  }}
                  onChangeMode={(mode) => {
                    handleConfigChange({ mode });
                  }}
                  onQuickConfig={(patch) => {
                    handleConfigChange(patch);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={(open) => (open ? handleOpenSettings() : handleCloseSettings())}
        settings={settings}
        onChange={updateSettings}
        onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
      />
    </div>
    </MotionConfig>
  );
}
