"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { CaretStyle, TestStatus, WordState } from "@/types/typing";

interface TypingAreaProps {
  words: WordState[];
  currentWordIndex: number;
  status: TestStatus;
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  fontSize: "sm" | "md" | "lg" | "xl";
  typingWidth: "narrow" | "medium" | "wide";
  fontFamily: "mono" | "sans";
  highlightIncorrect: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const fontSizeClasses: Record<TypingAreaProps["fontSize"], string> = {
  sm: "text-[1.25rem] sm:text-[1.5rem]",
  md: "text-[1.5rem] sm:text-[1.75rem]",
  lg: "text-[1.7rem] sm:text-[2rem]",
  xl: "text-[2rem] sm:text-[2.35rem]",
};

const widthClasses: Record<TypingAreaProps["typingWidth"], string> = {
  narrow: "max-w-3xl",
  medium: "max-w-5xl",
  wide: "max-w-6xl",
};

export function TypingArea({
  words,
  currentWordIndex,
  status,
  caretStyle,
  smoothCaret,
  fontSize,
  typingWidth,
  fontFamily,
  highlightIncorrect,
  containerRef,
}: TypingAreaProps) {
  const wordsViewportRef = useRef<HTMLDivElement>(null);
  const wordsInnerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lineShiftRef = useRef(0);

  // Focus the hidden input when test is active/idle
  useEffect(() => {
    if (status !== "completed") {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [status, currentWordIndex]);

  // Expose focus via the containerRef (used by parent)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const focusInput = () => inputRef.current?.focus({ preventScroll: true });
    el.addEventListener("focus", focusInput);
    return () => el.removeEventListener("focus", focusInput);
  }, [containerRef]);

  const activeWord = words[currentWordIndex];
  const activeTypedLen = activeWord?.typed.length ?? 0;

  useLayoutEffect(() => {
    const viewport = wordsViewportRef.current;
    const inner = wordsInnerRef.current;
    const caret = caretRef.current;
    if (!viewport || !inner) return;

    if (status === "idle" && currentWordIndex === 0) {
      lineShiftRef.current = 0;
      inner.style.transform = "translateY(0px)";
    }

    const target = activeCharRef.current;
    if (!target) {
      if (caret) {
        caret.style.left = "0px";
        caret.style.top = "4px";
        caret.style.height = "1.4em";
        caret.style.width = caretStyle === "line" ? "2px" : "0.6em";
      }
      return;
    }

    const innerRect = inner.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const caretLeft = targetRect.left - innerRect.left;
    const top = targetRect.top - innerRect.top;
    const height = targetRect.height || 32;

    let width = 2;
    if (caretStyle === "block" || caretStyle === "underline") {
      width = Math.max(10, targetRect.width || 14);
    }

    if (caret) {
      caret.style.left = `${caretLeft}px`;
      caret.style.top = `${caretStyle === "underline" ? top + height - 2 : top + 2}px`;
      caret.style.height = `${caretStyle === "underline" ? 2 : Math.max(0, height - 4)}px`;
      caret.style.width = `${caretStyle === "line" ? 2 : width}px`;
    }

    // Auto-scroll: keep active line in view (~3 lines)
    const lineHeight = height || 40;
    const currentShift = status === "idle" && currentWordIndex === 0 ? 0 : lineShiftRef.current;
    const targetTopInViewport = top + currentShift;
    const viewportHeight = viewport.clientHeight;
    const maxVisibleTop = viewportHeight - lineHeight * 1.5;
    const minVisibleTop = lineHeight * 0.1;

    let nextShift = currentShift;
    if (targetTopInViewport > maxVisibleTop) {
      nextShift = currentShift - (targetTopInViewport - maxVisibleTop);
    } else if (targetTopInViewport < minVisibleTop) {
      nextShift = Math.min(0, currentShift + (minVisibleTop - targetTopInViewport));
    }
    if (nextShift !== currentShift) {
      lineShiftRef.current = nextShift;
      inner.style.transform = `translateY(${nextShift}px)`;
    } else {
      inner.style.transform = `translateY(${currentShift}px)`;
    }
  }, [words, currentWordIndex, activeTypedLen, status, caretStyle, activeWord, fontSize, typingWidth, fontFamily]);

  // Re-measure on resize
  useEffect(() => {
    const onResize = () => {
      // Force a reflow measurement by toggling a no-op style read; layout effect deps will handle on next render.
      // Simpler: dispatch a small state-free remeasure by directly updating caret position.
      const viewport = wordsViewportRef.current;
      const inner = wordsInnerRef.current;
      const caret = caretRef.current;
      const target = activeCharRef.current;
      if (!viewport || !inner || !caret || !target) return;
      const innerRect = inner.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const caretLeft = targetRect.left - innerRect.left;
      const top = targetRect.top - innerRect.top;
      const height = targetRect.height || 32;
      caret.style.left = `${caretLeft}px`;
      caret.style.top = `${caretStyle === "underline" ? top + height - 2 : top + 2}px`;
      caret.style.height = `${caretStyle === "underline" ? 2 : Math.max(0, height - 4)}px`;
      caret.style.width = `${caretStyle === "line" ? 2 : Math.max(10, targetRect.width || 14)}px`;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [caretStyle]);

  const handleAreaClick = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      className={[
        "relative mx-auto w-full",
        widthClasses[typingWidth],
      ].join(" ")}
      onClick={handleAreaClick}
    >
      <input
        ref={inputRef}
        data-typing-input="true"
        className="pointer-events-none absolute left-0 top-0 z-0 h-1 w-1 opacity-0"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Typing input"
        onInput={(e) => {
          // Keep input empty; actual typing is handled by keydown.
          e.currentTarget.value = "";
        }}
      />

      <div
        ref={containerRef}
        tabIndex={-1}
        className="relative outline-none"
        aria-label="Typing test area"
      >
        <div
          ref={wordsViewportRef}
          className="relative overflow-hidden"
          style={{ height: "calc(3.2em * 3)" }}
        >
          <div
            ref={wordsInnerRef}
            className={[
              "relative flex flex-wrap content-start gap-x-[0.6em] gap-y-[0.55em] leading-[1.6] transition-transform duration-150 ease-out",
              fontSizeClasses[fontSize],
              fontFamily === "mono" ? "font-mono" : "font-sans",
              "select-none",
            ].join(" ")}
            style={{ transform: "translateY(0px)" }}
          >
            {/* Caret */}
            {status !== "completed" && (
              <div
                ref={caretRef}
                aria-hidden="true"
                className={[
                  "pointer-events-none absolute z-10",
                  smoothCaret ? "transition-[left,top,width,height] duration-100 ease-out" : "",
                  caretStyle === "line" ? "bg-caret" : "",
                  caretStyle === "block" ? "bg-caret/25 border border-caret/60" : "",
                  caretStyle === "underline" ? "border-b-2 border-caret bg-transparent" : "",
                  status === "idle" ? "caret-blink" : "",
                ].join(" ")}
                style={{
                  left: 0,
                  top: 2,
                  height: "1.4em",
                  width: caretStyle === "line" ? 2 : 12,
                  borderRadius: caretStyle === "block" ? 2 : 1,
                }}
              />
            )}

            {words.map((word, wordIndex) => {
              const isCurrent = wordIndex === currentWordIndex;
              const typed = word.typed;
              const chars = word.text.split("");
              const extraChars = typed.length > chars.length ? typed.slice(chars.length).split("") : [];

              return (
                <div key={word.id} className="flex whitespace-nowrap" data-word-index={wordIndex}>
                  {chars.map((char, charIndex) => {
                    const typedChar = typed[charIndex];
                    let colorClass = "text-muted-2/70";
                    if (typedChar !== undefined) {
                      colorClass = typedChar === char ? "text-correct" : (highlightIncorrect ? "text-incorrect" : "text-correct/70");
                    }
                    const isCaretHere = isCurrent && status !== "completed" && typed.length === charIndex;
                    const isWrong = typedChar !== undefined && typedChar !== char;

                    return (
                      <span
                        key={charIndex}
                        ref={isCaretHere ? activeCharRef : null}
                        className={[
                          "relative inline-block",
                          colorClass,
                          isWrong && highlightIncorrect ? "underline decoration-incorrect/50 underline-offset-[4px]" : "",
                        ].join(" ")}
                      >
                        {char}
                      </span>
                    );
                  })}

                  {extraChars.map((ch, i) => (
                    <span key={`extra-${i}`} className="relative inline-block text-incorrect/90">
                      {ch}
                    </span>
                  ))}

                  {isCurrent && status !== "completed" && typed.length >= chars.length && (
                    <span ref={activeCharRef} className="inline-block w-0 overflow-hidden" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
}
