"use client";

import { memo } from "react";

import type { TestStatus, TypingStats, TestMode } from "@/types/typing";

interface LiveStatsProps {
  stats: TypingStats;
  timeLeft: number;
  mode: TestMode;
  status: TestStatus;
  showWpm: boolean;
  showAccuracy: boolean;
}

export const LiveStats = memo(function LiveStats({ stats, timeLeft, mode, status, showWpm, showAccuracy }: LiveStatsProps) {
  const seconds = Math.ceil(timeLeft);
  const isLow = mode === "time" && status === "running" && seconds <= 5;

  return (
    <div className="flex w-full max-w-4xl flex-wrap items-end justify-between gap-3 px-1 sm:gap-4">
      <div className="flex items-end gap-6 sm:gap-8">
        {mode === "time" ? (
          <div className="min-w-[64px]">
            <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-muted-2">time</p>
            <p
              className={[
                "font-mono text-3xl font-medium leading-none tabular-nums transition-colors duration-300 sm:text-4xl",
                isLow ? "text-incorrect" : "text-accent",
                status === "idle" ? "opacity-90" : "",
              ].join(" ")}
              aria-live="polite"
              aria-label={`${seconds} seconds remaining`}
            >
              {seconds}
            </p>
          </div>
        ) : (
          <div className="min-w-[72px]">
            <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-muted-2">words</p>
            <p className="font-mono text-3xl font-medium leading-none tabular-nums text-accent sm:text-4xl" aria-live="polite">
              {stats.correctWords}
              <span className="text-muted-2">/{stats.totalWords}</span>
            </p>
          </div>
        )}
      </div>

      <div className="ml-auto flex items-end gap-4 sm:gap-8">
        {showWpm && (
          <div className="text-right">
            <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-muted-2">wpm</p>
            <p className="font-mono text-2xl leading-none tabular-nums text-foreground/90 sm:text-3xl" aria-live="polite">
              {status === "idle" ? "0" : Math.round(stats.wpm)}
            </p>
          </div>
        )}
        {showAccuracy && (
          <div className="text-right">
            <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-muted-2">acc</p>
            <p className="font-mono text-2xl leading-none tabular-nums text-foreground/90 sm:text-3xl" aria-live="polite">
              {status === "idle" ? "100" : Math.round(stats.accuracy)}
              <span className="ml-0.5 text-base text-muted">%</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
});


