"use client";

import { memo } from "react";

import { Clock, Type, Hash, AtSign, Shuffle, BookOpen, Sparkles } from "lucide-react";
import type { TestConfig, TimeDuration, WordCount, WordCategory } from "@/types/typing";

interface TypingToolbarProps {
  config: TestConfig;
  onChange: (patch: Partial<TestConfig>) => void;
  disabled?: boolean;
  visible?: boolean;
}

const TIME_OPTIONS: TimeDuration[] = [10, 15, 30, 60, 120];
const WORD_OPTIONS: WordCount[] = [10, 25, 50, 100];

const CATEGORY_OPTIONS: { value: WordCategory; label: string; icon: React.ReactNode }[] = [
  { value: "common", label: "common", icon: <BookOpen className="h-3.5 w-3.5" /> },
  { value: "advanced", label: "advanced", icon: <Sparkles className="h-3.5 w-3.5" /> },
  { value: "random", label: "random", icon: <Shuffle className="h-3.5 w-3.5" /> },
  { value: "numbers", label: "numbers", icon: <Hash className="h-3.5 w-3.5" /> },
  { value: "punctuation", label: "punctuation", icon: <AtSign className="h-3.5 w-3.5" /> },
  { value: "mixed", label: "mixed", icon: <Type className="h-3.5 w-3.5" /> },
];

function ToolbarButton({
  active,
  onClick,
  children,
  disabled,
  title,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={[
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[13px] transition-colors duration-150 sm:py-1.5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
        "disabled:pointer-events-none disabled:opacity-40",
        active ? "text-accent" : "text-muted hover:text-foreground",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export const TypingToolbar = memo(function TypingToolbar({ config, onChange, disabled = false, visible = true }: TypingToolbarProps) {
  return (
    <div
      className={[
        "flex w-full max-w-4xl flex-wrap items-center justify-center gap-2 rounded-xl border border-border/70 bg-surface/35 px-3 py-2.5 backdrop-blur-sm transition-all duration-200",
        visible ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 -translate-y-2",
      ].join(" ")}
      aria-hidden={!visible}
    >
      {/* Mode */}
      <div className="flex items-center gap-1">
        <ToolbarButton
          active={config.mode === "time"}
          onClick={() => onChange({ mode: "time" })}
          disabled={disabled}
          title="Time mode"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>time</span>
        </ToolbarButton>
        <ToolbarButton
          active={config.mode === "words"}
          onClick={() => onChange({ mode: "words" })}
          disabled={disabled}
          title="Words mode"
        >
          <Type className="h-3.5 w-3.5" />
          <span>words</span>
        </ToolbarButton>
      </div>

      <div className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

      {/* Duration / Word count */}
      <div className="flex items-center gap-0.5">
        {config.mode === "time"
          ? TIME_OPTIONS.map((d) => (
              <ToolbarButton
                key={d}
                active={config.duration === d}
                onClick={() => onChange({ duration: d })}
                disabled={disabled}
              >
                {d}
              </ToolbarButton>
            ))
          : WORD_OPTIONS.map((c) => (
              <ToolbarButton
                key={c}
                active={config.wordCount === c}
                onClick={() => onChange({ wordCount: c })}
                disabled={disabled}
              >
                {c}
              </ToolbarButton>
            ))}
      </div>

      <div className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

      {/* Categories */}
      <div className="flex flex-wrap items-center justify-center gap-0.5">
        {CATEGORY_OPTIONS.map((cat) => (
          <ToolbarButton
            key={cat.value}
            active={config.category === cat.value}
            onClick={() => onChange({ category: cat.value })}
            disabled={disabled}
            title={cat.label}
          >
            <span className="hidden sm:inline-flex">{cat.icon}</span>
            <span>{cat.label}</span>
          </ToolbarButton>
        ))}
      </div>
    </div>
  );
});

