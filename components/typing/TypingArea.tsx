"use client";

import { memo, useEffect, useLayoutEffect, useRef } from "react";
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

interface WordViewProps {
  word: WordState;
  isCurrent: boolean;
  isCompleted: boolean;
  highlightIncorrect: boolean;
  activeCharRef: React.RefObject<HTMLSpanElement | null>;
}

const WordView = memo(function WordView({
  word,
  isCurrent,
  isCompleted,
  highlightIncorrect,
  activeCharRef,
}: WordViewProps) {
  const typed = word.typed;
  const chars = word.text;
  const extraChars = typed.length > chars.length ? typed.slice(chars.length) : "";

  return (
    <div className="flex whitespace-nowrap" data-word-index>
      {Array.from(chars).map((char, charIndex) => {
        const typedChar = typed[charIndex];
        let colorClass = "text-muted-2/70";
        if (typedChar !== undefined) {
          colorClass =
            typedChar === char
              ? "text-correct"
              : highlightIncorrect
                ? "text-incorrect"
                : "text-correct/70";
        }
        const isCaretHere = isCurrent && !isCompleted && typed.length === charIndex;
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

      {extraChars.length > 0 &&
        Array.from(extraChars).map((ch, i) => (
          <span key={`e-${i}`} className="relative inline-block text-incorrect/90">
            {ch}
          </span>
        ))}

      {isCurrent && !isCompleted && typed.length >= chars.length && (
        <span ref={activeCharRef} className="inline-block w-0 overflow-hidden" aria-hidden="true" />
      )}
    </div>
  );
});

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

  useEffect(() => {
    if (status !== "completed") {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [status, currentWordIndex]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const focusInput = () => inputRef.current?.focus({ preventScroll: true });
    el.addEventListener("focus", focusInput);
    return () => el.removeEventListener("focus", focusInput);
  }, [containerRef]);

  const activeWord = words[currentWordIndex];
  const activeTypedLen = activeWord?.typed.length ?? 0;
  const isCompleted = status === "completed";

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
    if (!target || !caret) {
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
    const width = caretStyle === "line" ? 2 : Math.max(10, targetRect.width || 14);

    caret.style.left = `${caretLeft}px`;
    caret.style.top = `${caretStyle === "underline" ? top + height - 2 : top + 2}px`;
    caret.style.height = `${caretStyle === "underline" ? 2 : Math.max(0, height - 4)}px`;
    caret.style.width = `${width}px`;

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
    }
    inner.style.transform = `translateY(${nextShift}px)`;
  }, [words, currentWordIndex, activeTypedLen, status, caretStyle, activeWord, fontSize, typingWidth, fontFamily]);

  useEffect(() => {
    const onResize = () => {
      const viewport = wordsViewportRef.current;
      const inner = wordsInnerRef.current;
      const caret = caretRef.current;
      const target = activeCharRef.current;
      if (!viewport || !inner || !caret || !target) return;
      const innerRect = inner.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      caret.style.left = `${targetRect.left - innerRect.left}px`;
      const top = targetRect.top - innerRect.top;
      const height = targetRect.height || 32;
      caret.style.top = `${caretStyle === "underline" ? top + height - 2 : top + 2}px`;
      caret.style.height = `${caretStyle === "underline" ? 2 : Math.max(0, height - 4)}px`;
      caret.style.width = `${caretStyle === "line" ? 2 : Math.max(10, targetRect.width || 14)}px`;
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [caretStyle]);

  return (
    <div className={["relative mx-auto w-full", widthClasses[typingWidth]].join(" ")} onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <input
        ref={inputRef}
        data-typing-input="true"
        className="absolute left-0 top-0 z-0 h-px w-px opacity-0"
        style={{ fontSize: "16px" }}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode="text"
        aria-label="Typing input"
        onInput={(e) => {
          e.currentTarget.value = "";
        }}
      />

      <div ref={containerRef} tabIndex={-1} className="relative outline-none" aria-label="Typing test area">
        <div ref={wordsViewportRef} className="relative overflow-hidden" style={{ height: "calc(3.2em * 3)" }}>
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
            {!isCompleted && (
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
                style={{ left: 0, top: 2, height: "1.4em", width: caretStyle === "line" ? 2 : 12, borderRadius: caretStyle === "block" ? 2 : 1 }}
              />
            )}

            {words.map((word, index) => (
              <WordView
                key={word.id}
                word={word}
                isCurrent={index === currentWordIndex}
                isCompleted={isCompleted}
                highlightIncorrect={highlightIncorrect}
                activeCharRef={activeCharRef}
              />
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
}
