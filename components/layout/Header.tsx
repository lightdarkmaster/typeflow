"use client";

import { memo, useState } from "react";
import { Keyboard, RotateCcw, Settings, Sun, Moon, Keyboard as KeyboardIcon } from "lucide-react";

interface HeaderProps {
  onOpenSettings: () => void;
  onRestart: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export const Header = memo(function Header({ onOpenSettings, onRestart, theme, onToggleTheme }: HeaderProps) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3 sm:gap-6">
        <button
          onClick={onRestart}
          className="group flex min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:gap-2.5"
          aria-label="TypeFlow home"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent/15 text-accent transition-colors group-hover:bg-accent/20">
            <Keyboard className="h-4 w-4" />
          </div>
          <span className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
            type<span className="text-accent">flow</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 sm:flex">
          <button
            onClick={onRestart}
            className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            typing test
          </button>
          <div className="relative">
            <button
              onClick={() => setAboutOpen((v) => !v)}
              className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              aria-expanded={aboutOpen}
              aria-haspopup="dialog"
            >
              about
            </button>
            {aboutOpen && (
              <div className="absolute left-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-background-elevated p-4 shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">About TypeFlow</p>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      A minimalist typing test built for focus. Measure your speed,
                      accuracy, and consistency with every run.
                    </p>
                  </div>
                  <button
                    onClick={() => setAboutOpen(false)}
                    className="rounded p-1 text-muted hover:text-foreground"
                    aria-label="Close about"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <div className="mr-1 hidden items-center gap-1.5 rounded-md border border-border/70 bg-surface/40 px-2.5 py-1.5 text-[11px] text-muted md:flex">
          <KeyboardIcon className="h-3.5 w-3.5" />
          <span>tab + enter to restart</span>
        </div>

        <button
          onClick={() => setAboutOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:hidden"
          aria-label="About TypeFlow"
          title="About"
          aria-expanded={aboutOpen}
        >
          <span className="text-sm font-medium">i</span>
        </button>

        <button
          onClick={onRestart}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label="Restart test"
          title="Restart test"
        >
          <RotateCcw className="h-[18px] w-[18px]" />
        </button>

        <button
          onClick={onToggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        <button
          onClick={onOpenSettings}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label="Open settings"
          title="Settings"
        >
          <Settings className="h-[18px] w-[18px]" />
        </button>
      </div>

      {aboutOpen && (
        <div className="absolute left-4 right-4 top-[72px] z-30 rounded-xl border border-border bg-background-elevated p-4 shadow-lg sm:hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">About TypeFlow</p>
              <p className="mt-2 text-sm leading-6 text-muted">
                A minimalist typing test built for focus. Measure your speed, accuracy, and consistency with every run.
              </p>
            </div>
            <button onClick={() => setAboutOpen(false)} className="rounded p-1 text-muted hover:text-foreground" aria-label="Close about">×</button>
          </div>
        </div>
      )}
    </header>
  );
});
