"use client";

import { motion } from "framer-motion";
import { RotateCcw, Clock, Type, ArrowLeft } from "lucide-react";
import type { TestConfig, TypingStats } from "@/types/typing";
import { formatDurationMs } from "@/lib/calculations";

interface ResultsScreenProps {
  stats: TypingStats;
  config: TestConfig;
  onRestart: () => void;
  onRepeatSame: () => void;
  onChangeMode: (mode: TestConfig["mode"]) => void;
  onQuickConfig: (patch: Partial<TestConfig>) => void;
}

function StatCard({
  label,
  value,
  sub,
  accent = false,
  delay = 0,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: "easeOut" }}
      className="rounded-xl border border-border/70 bg-surface/35 px-4 py-4"
    >
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted-2">{label}</p>
      <p
        className={[
          "mt-2 font-mono text-2xl leading-none tabular-nums",
          accent ? "text-accent" : "text-foreground/90",
        ].join(" ")}
      >
        {value}
      </p>
      {sub && <p className="mt-2 text-xs text-muted">{sub}</p>}
    </motion.div>
  );
}

function WpmChart({ history }: { history: number[] }) {
  if (history.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-border/70 bg-surface/20 text-sm text-muted">
        Not enough data for a chart
      </div>
    );
  }

  const width = 800;
  const height = 220;
  const padding = { top: 18, right: 20, bottom: 28, left: 42 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;
  const maxY = Math.max(60, Math.ceil(Math.max(...history) / 10) * 10 + 10);
  const minY = 0;

  const points = history.map((v, i) => {
    const x = padding.left + (i / (history.length - 1)) * innerW;
    const y = padding.top + innerH - ((v - minY) / (maxY - minY)) * innerH;
    return { x, y, v, i };
  });

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L ${points[points.length - 1].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} Z`;

  const yTicks = 4;
  const ticks = Array.from({ length: yTicks + 1 }, (_, i) => {
    const value = Math.round((maxY / yTicks) * i);
    const y = padding.top + innerH - (value / maxY) * innerH;
    return { value, y };
  });

  return (
    <div className="rounded-xl border border-border/70 bg-surface/20 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-2">wpm over time</p>
        <p className="text-xs text-muted">seconds</p>
      </div>
      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full">
          <defs>
            <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {ticks.map((t) => (
            <g key={t.value}>
              <line
                x1={padding.left}
                y1={t.y}
                x2={width - padding.right}
                y2={t.y}
                stroke="var(--border)"
                strokeDasharray="4 4"
              />
              <text
                x={padding.left - 8}
                y={t.y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--muted)"
                style={{ fontFamily: "var(--font-mono-ui), monospace" }}
              >
                {t.value}
              </text>
            </g>
          ))}

          <path d={area} fill="url(#wpmFill)" />
          <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {points.map((p) => (
            <g key={p.i}>
              <circle cx={p.x} cy={p.y} r="2.5" fill="var(--accent)" />
            </g>
          ))}

          {points
            .filter((_, i) => i % Math.max(1, Math.floor(points.length / 10)) === 0 || i === points.length - 1)
            .map((p) => (
              <text
                key={`x-${p.i}`}
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="var(--muted)"
                style={{ fontFamily: "var(--font-mono-ui), monospace" }}
              >
                {p.i + 1}
              </text>
            ))}
        </svg>
      </div>
    </div>
  );
}

export function ResultsScreen({ stats, config, onRestart, onRepeatSame, onChangeMode, onQuickConfig }: ResultsScreenProps) {
  const totalChars = stats.correctChars + stats.incorrectChars;
  const correctPct = totalChars > 0 ? Math.round((stats.correctChars / totalChars) * 100) : 100;
  const incorrectPct = totalChars > 0 ? 100 - correctPct : 0;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-2 text-sm text-muted"
          >
            test complete
          </motion.p>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-2">wpm</p>
              <p className="mt-2 font-mono text-6xl font-medium leading-none tracking-tight text-accent sm:text-8xl">
                {Math.round(stats.wpm)}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: "easeOut" }}
            >
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-2">accuracy</p>
              <p className="mt-2 font-mono text-4xl font-medium leading-none tracking-tight text-foreground/90 sm:text-6xl">
                {Math.round(stats.accuracy)}<span className="text-2xl text-muted sm:text-3xl">%</span>
              </p>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-[#1a1a1a] transition-transform duration-150 hover:translate-y-[-1px] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            <RotateCcw className="h-4 w-4" />
            Restart test
          </button>
          <button
            onClick={onRepeatSame}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/40 px-4 py-2.5 text-sm text-foreground/90 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            Try again
          </button>
        </motion.div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="raw wpm" value={Math.round(stats.rawWpm)} delay={0.05} />
        <StatCard label="consistency" value={`${stats.consistency}%`} delay={0.08} />
        <StatCard label="characters" value={`${stats.correctChars}/${stats.incorrectChars}`} sub="correct / incorrect" delay={0.11} />
        <StatCard label="words" value={stats.correctWords} sub={`of ${stats.totalWords} in test`} delay={0.14} />
        <StatCard label="time" value={formatDurationMs(stats.elapsedMs)} sub={config.mode === "time" ? `${config.duration}s mode` : `${config.wordCount} words mode`} delay={0.17} />
        <StatCard label="mode" value={config.mode} sub={config.category} delay={0.2} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <WpmChart history={stats.wpmHistory} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.18 }}
          className="rounded-xl border border-border/70 bg-surface/20 p-4"
        >
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted-2">correctness breakdown</p>
          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted">Correct</span>
                <span className="font-mono text-foreground/90">{stats.correctChars} <span className="text-muted">({correctPct}%)</span></span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-correct/80" style={{ width: `${correctPct}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted">Incorrect</span>
                <span className="font-mono text-foreground/90">{stats.incorrectChars} <span className="text-muted">({incorrectPct}%)</span></span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-incorrect/80" style={{ width: `${incorrectPct}%` }} />
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Total typed</span>
                <span className="font-mono text-foreground/90">{stats.totalTyped}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted">Missed</span>
                <span className="font-mono text-foreground/90">{stats.missedChars}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted">Extra</span>
                <span className="font-mono text-foreground/90">{stats.extraChars}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.25 }}
        className="flex flex-wrap items-center gap-3 border-t border-border/60 pt-5"
      >
        <span className="mr-1 text-sm text-muted">Next:</span>
        <button
          onClick={() => onChangeMode("time")}
          className={[
            "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
            config.mode === "time" ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface hover:text-foreground",
          ].join(" ")}
        >
          <Clock className="h-4 w-4" />
          Time test
        </button>
        <button
          onClick={() => onChangeMode("words")}
          className={[
            "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
            config.mode === "words" ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface hover:text-foreground",
          ].join(" ")}
        >
          <Type className="h-4 w-4" />
          Words test
        </button>
        <div className="hidden h-5 w-px bg-border sm:block" />
        <span className="text-xs text-muted-2">Try another:</span>
        {config.mode === "time" ? (
          [10, 15, 30, 60, 120].map((d) => (
            <button
              key={d}
              onClick={() => onQuickConfig({ mode: "time", duration: d as 10 | 15 | 30 | 60 | 120 })}
              className={[
                "rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-surface hover:text-foreground",
                config.duration === d ? "text-accent" : "text-muted",
              ].join(" ")}
              title={`${d} seconds`}
            >
              {d}s
            </button>
          ))
        ) : (
          [10, 25, 50, 100].map((c) => (
            <button
              key={c}
              onClick={() => onQuickConfig({ mode: "words", wordCount: c as 10 | 25 | 50 | 100 })}
              className={[
                "rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-surface hover:text-foreground",
                config.wordCount === c ? "text-accent" : "text-muted",
              ].join(" ")}
              title={`${c} words`}
            >
              {c}
            </button>
          ))
        )}
        <button
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:ml-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to test
        </button>
      </motion.div>

      <p className="text-center text-xs text-muted-2">
        Press <kbd className="rounded border border-border bg-surface/50 px-1.5 py-0.5 font-mono text-[10px] text-muted">enter</kbd> to start a new test
      </p>
    </div>
  );
}
