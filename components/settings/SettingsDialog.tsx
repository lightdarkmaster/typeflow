"use client";

import { useEffect } from "react";
import { X, RotateCcw } from "lucide-react";
import type { Settings, TimeDuration, WordCount, WordCategory, CaretStyle } from "@/types/typing";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: Settings;
  onChange: (updater: (prev: Settings) => Settings) => void;
  onResetDefaults: () => void;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-medium text-foreground">{children}</h3>;
}

function Row({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <p className="text-sm text-foreground/90">{label}</p>
        {description && <p className="mt-1 text-xs leading-5 text-muted">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface/60 p-1" role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={[
              "rounded-md px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
              active ? "bg-background-elevated text-accent shadow-sm" : "text-muted hover:text-foreground",
            ].join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={[
        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
        checked ? "bg-accent/80" : "bg-surface-2",
      ].join(" ")}
    >
      <span
        className={[
          "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-6" : "translate-x-1",
        ].join(" ")}
      />
    </button>
  );
}

export function SettingsDialog({ open, onOpenChange, settings, onChange, onResetDefaults }: SettingsDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  const { appearance, behavior, defaults } = settings;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => onOpenChange(false)} />
      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-background-elevated shadow-2xl sm:max-h-[85vh] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Settings</h2>
            <p className="mt-1 text-xs text-muted">Customize the look and feel. Changes apply for this session only.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              title="Reset to defaults"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              onClick={() => onOpenChange(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              aria-label="Close settings"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {/* Appearance */}
          <section className="border-b border-border pb-4">
            <SectionTitle>Appearance</SectionTitle>
            <div className="mt-2 divide-y divide-border/60">
              <Row label="Theme" description="Choose the interface theme.">
                <Segmented
                  ariaLabel="Theme"
                  value={appearance.theme}
                  options={[
                    { value: "dark", label: "Dark" },
                    { value: "light", label: "Light" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, theme: v } }))}
                />
              </Row>

              <Row label="Accent color" description="Used for highlights, caret, and key actions.">
                <div className="flex flex-wrap items-center gap-2">
                  {["#e2b714", "#d4a72c", "#7dd3a8", "#8ab4f8", "#f0a3a3", "#c9a7ff"].map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Accent ${color}`}
                      onClick={() => onChange((s) => ({ ...s, appearance: { ...s.appearance, accentColor: color } }))}
                      className={[
                        "h-7 w-7 rounded-full border-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
                        appearance.accentColor === color ? "border-foreground/70" : "border-transparent",
                      ].join(" ")}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </Row>

              <Row label="Typing font" description="Font used in the typing area.">
                <Segmented
                  ariaLabel="Typing font"
                  value={appearance.fontFamily}
                  options={[
                    { value: "mono", label: "Mono" },
                    { value: "sans", label: "Sans" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, fontFamily: v } }))}
                />
              </Row>

              <Row label="Font size" description="Typing text size.">
                <Segmented
                  ariaLabel="Font size"
                  value={appearance.fontSize}
                  options={[
                    { value: "sm", label: "S" },
                    { value: "md", label: "M" },
                    { value: "lg", label: "L" },
                    { value: "xl", label: "XL" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, fontSize: v as Settings["appearance"]["fontSize"] } }))}
                />
              </Row>

              <Row label="Typing width" description="Maximum width of the typing area.">
                <Segmented
                  ariaLabel="Typing width"
                  value={appearance.typingWidth}
                  options={[
                    { value: "narrow", label: "Narrow" },
                    { value: "medium", label: "Medium" },
                    { value: "wide", label: "Wide" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, typingWidth: v as Settings["appearance"]["typingWidth"] } }))}
                />
              </Row>

              <Row label="Caret style" description="How the typing cursor looks.">
                <Segmented
                  ariaLabel="Caret style"
                  value={appearance.caretStyle}
                  options={[
                    { value: "line", label: "Line" },
                    { value: "block", label: "Block" },
                    { value: "underline", label: "Underline" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, caretStyle: v as CaretStyle } }))}
                />
              </Row>

              <Row label="Smooth caret" description="Animate caret movement between characters.">
                <Toggle
                  label="Smooth caret"
                  checked={appearance.smoothCaret}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, smoothCaret: v } }))}
                />
              </Row>

              <Row label="Sound effects" description="Play subtle sounds on keypress (visual setting only in this session).">
                <Toggle
                  label="Sound effects"
                  checked={appearance.soundEffects}
                  onChange={(v) => onChange((s) => ({ ...s, appearance: { ...s.appearance, soundEffects: v } }))}
                />
              </Row>
            </div>
          </section>

          {/* Behavior */}
          <section className="border-b border-border py-4">
            <SectionTitle>Typing behavior</SectionTitle>
            <div className="mt-2 divide-y divide-border/60">
              <Row label="Show live WPM" description="Display words per minute while typing.">
                <Toggle
                  label="Show live WPM"
                  checked={behavior.showLiveWpm}
                  onChange={(v) => onChange((s) => ({ ...s, behavior: { ...s.behavior, showLiveWpm: v } }))}
                />
              </Row>
              <Row label="Show live accuracy" description="Display accuracy percentage while typing.">
                <Toggle
                  label="Show live accuracy"
                  checked={behavior.showLiveAccuracy}
                  onChange={(v) => onChange((s) => ({ ...s, behavior: { ...s.behavior, showLiveAccuracy: v } }))}
                />
              </Row>
              <Row label="Highlight incorrect characters" description="Underline and color incorrect characters.">
                <Toggle
                  label="Highlight incorrect characters"
                  checked={behavior.highlightIncorrect}
                  onChange={(v) => onChange((s) => ({ ...s, behavior: { ...s.behavior, highlightIncorrect: v } }))}
                />
              </Row>
              <Row label="Allow backspace corrections" description="When off, backspace is ignored during tests.">
                <Toggle
                  label="Allow backspace corrections"
                  checked={behavior.allowBackspace}
                  onChange={(v) => onChange((s) => ({ ...s, behavior: { ...s.behavior, allowBackspace: v } }))}
                />
              </Row>
              <Row label="Include punctuation" description="Mix punctuation into generated words (for non-punctuation categories).">
                <Toggle
                  label="Include punctuation"
                  checked={behavior.punctuation}
                  onChange={(v) => onChange((s) => ({ ...s, behavior: { ...s.behavior, punctuation: v } }))}
                />
              </Row>
              <Row label="Include numbers" description="Mix numbers into generated words (for non-number categories).">
                <Toggle
                  label="Include numbers"
                  checked={behavior.numbers}
                  onChange={(v) => onChange((s) => ({ ...s, behavior: { ...s.behavior, numbers: v } }))}
                />
              </Row>
            </div>
          </section>

          {/* Defaults */}
          <section className="pt-4">
            <SectionTitle>Test defaults</SectionTitle>
            <p className="mt-1 text-xs text-muted">Default selections for new sessions (resets on refresh).</p>
            <div className="mt-2 divide-y divide-border/60">
              <Row label="Default mode">
                <Segmented
                  ariaLabel="Default mode"
                  value={defaults.mode}
                  options={[
                    { value: "time", label: "Time" },
                    { value: "words", label: "Words" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, defaults: { ...s.defaults, mode: v as Settings["defaults"]["mode"] } }))}
                />
              </Row>
              <Row label="Default time duration">
                <Segmented
                  ariaLabel="Default duration"
                  value={defaults.duration}
                  options={[
                    { value: 10, label: "10s" },
                    { value: 15, label: "15s" },
                    { value: 30, label: "30s" },
                    { value: 60, label: "60s" },
                    { value: 120, label: "120s" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, defaults: { ...s.defaults, duration: v as TimeDuration } }))}
                />
              </Row>
              <Row label="Default word count">
                <Segmented
                  ariaLabel="Default word count"
                  value={defaults.wordCount}
                  options={[
                    { value: 10, label: "10" },
                    { value: 25, label: "25" },
                    { value: 50, label: "50" },
                    { value: 100, label: "100" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, defaults: { ...s.defaults, wordCount: v as WordCount } }))}
                />
              </Row>
              <Row label="Default word category">
                <Segmented
                  ariaLabel="Default category"
                  value={defaults.category}
                  options={[
                    { value: "common", label: "Common" },
                    { value: "advanced", label: "Advanced" },
                    { value: "random", label: "Random" },
                    { value: "numbers", label: "Numbers" },
                    { value: "punctuation", label: "Punctuation" },
                    { value: "mixed", label: "Mixed" },
                  ]}
                  onChange={(v) => onChange((s) => ({ ...s, defaults: { ...s.defaults, category: v as WordCategory } }))}
                />
              </Row>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
