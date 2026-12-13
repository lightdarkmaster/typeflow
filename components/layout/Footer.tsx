"use client";

import { memo } from "react";

interface FooterProps {
  showShortcutHint?: boolean;
}

export const Footer = memo(function Footer({ showShortcutHint = true }: FooterProps) {
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 pb-6 pt-2 text-xs text-muted-2 sm:flex-row sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <span className="text-muted">
          <span className="text-accent">type</span>flow
        </span>
        <span className="hidden text-border sm:inline">|</span>
        <span className="hidden sm:inline">practice makes precision</span>
      </div>
      <div className="flex items-center gap-4">
        {showShortcutHint && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-surface/50 px-1.5 py-0.5 font-mono text-[10px] text-muted">esc</kbd>
              <span>reset</span>
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-surface/50 px-1.5 py-0.5 font-mono text-[10px] text-muted">tab</kbd>
              <span>+</span>
              <kbd className="rounded border border-border bg-surface/50 px-1.5 py-0.5 font-mono text-[10px] text-muted">enter</kbd>
              <span>restart</span>
            </span>
          </div>
        )}
      </div>
    </footer>
  );
});
