"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KitchenTimer } from "@/hooks/useKitchenTimers";
import {
  KitchenTimerStrip,
  StepTimerButtons,
} from "@/components/KitchenTimers";
import { extractStepDurations, type StepDuration } from "@/utils/stepTimers";

interface CookModeProps {
  recipeName: string;
  steps: string[];
  ingredients: string[];
  servings: number;
  timers: KitchenTimer[];
  now: number;
  onStartTimer: (duration: StepDuration, stepIndex: number) => void;
  onCancelTimer: (id: string) => void;
  onClose: () => void;
}

const TAP_SLOP_PX = 14;
const SWIPE_PX = 64;
const POINTER_NAV_MS = 320;

export function CookMode({
  recipeName,
  steps,
  ingredients,
  servings,
  timers,
  now,
  onStartTimer,
  onCancelTimer,
  onClose,
}: CookModeProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, moved: false, swiped: false });
  const lastPointerNavAt = useRef(0);

  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);

  const total = steps.length;
  const done = total === 0 || index >= total;
  const current = done ? "" : steps[index];
  const stepNumber = Math.min(index + 1, total);
  const progress = done ? 1 : (index + 1) / total;

  const stepDurations = useMemo(
    () => (done ? [] : extractStepDurations(current)),
    [current, done],
  );

  const goNext = useCallback(() => {
    setShowIngredients(false);
    setIndex((prev) => Math.min(prev + 1, total));
  }, [total]);

  const goPrev = useCallback(() => {
    setShowIngredients(false);
    setIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const restart = useCallback(() => {
    setShowIngredients(false);
    setIndex(0);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const keepFocusInside = (event: FocusEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) {
        dialogRef.current?.focus();
      }
    };
    document.addEventListener("focusin", keepFocusInside);

    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      document.removeEventListener("focusin", keepFocusInside);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showIngredients) {
          setShowIngredients(false);
          return;
        }
        onClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
        return;
      }
      if (
        event.key === "ArrowRight" ||
        event.key === " " ||
        event.key === "Enter"
      ) {
        if (
          event.target instanceof HTMLElement &&
          event.target.closest("button, a, [role='button']")
        ) {
          return;
        }
        event.preventDefault();
        if (done) onClose();
        else goNext();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, goNext, goPrev, onClose, showIngredients]);

  const stepFromPointer = (direction: "next" | "prev") => {
    const now = Date.now();
    if (now - lastPointerNavAt.current < POINTER_NAV_MS) return;
    lastPointerNavAt.current = now;
    if (direction === "next") {
      if (done) onClose();
      else goNext();
    } else {
      goPrev();
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointer.current = {
      x: event.clientX,
      y: event.clientY,
      moved: false,
      swiped: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Some synthetic / lost-pointer events cannot capture.
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const dx = event.clientX - pointer.current.x;
    const dy = event.clientY - pointer.current.y;
    if (Math.abs(dx) > TAP_SLOP_PX || Math.abs(dy) > TAP_SLOP_PX) {
      pointer.current.moved = true;
    }
    if (pointer.current.swiped) return;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      pointer.current.swiped = true;
      stepFromPointer(dx < 0 ? "next" : "prev");
    }
  };

  // Pointerup only — the following `click` on touch is a compatibility ghost
  // and was advancing a second step.
  const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (pointer.current.swiped || pointer.current.moved) return;
    const bounds = dialogRef.current?.getBoundingClientRect();
    const midpoint = bounds
      ? bounds.left + bounds.width / 2
      : window.innerWidth / 2;
    stepFromPointer(event.clientX < midpoint ? "prev" : "next");
  };

  return (
    <div
      ref={dialogRef}
      className="no-print fixed inset-0 z-[400] flex flex-col overflow-hidden overscroll-none bg-light-pink text-primary outline-none select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <header className="mx-auto flex w-full max-w-5xl shrink-0 items-start gap-3 px-4 pb-3 pt-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
            Cook mode
          </p>
          <h2
            id={titleId}
            className="truncate text-lg font-semibold sm:text-xl"
          >
            {recipeName}
          </h2>
          <p className="mt-0.5 text-sm text-neutral-600" aria-live="polite">
            {done
              ? total === 0
                ? "No steps in this recipe"
                : "All steps done"
              : `Step ${stepNumber} of ${total}`}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-full border-2 border-primary px-4 text-sm font-semibold transition hover:bg-primary/5"
          onClick={onClose}
        >
          Close
        </button>
      </header>

      <div
        className="mx-auto h-1.5 w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-full bg-primary/10 sm:w-[calc(100%-3rem)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done ? total : stepNumber}
        aria-label="Cooking progress"
      >
        <div
          className="h-full rounded-full bg-secondary transition-[width] duration-200"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {timers.length > 0 && (
        <div className="mx-auto mt-3 w-full max-w-5xl px-4 sm:px-6">
          <KitchenTimerStrip
            timers={timers}
            now={now}
            onCancel={onCancelTimer}
          />
        </div>
      )}

      {done ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="font-miniver text-3xl text-secondary sm:text-4xl">
            All done
          </p>
          <p className="mt-4 max-w-md text-2xl font-semibold sm:text-3xl">
            {recipeName}
          </p>
          <p className="mt-3 text-neutral-600">
            {total} {total === 1 ? "step" : "steps"} · {servings}{" "}
            {servings === 1 ? "serving" : "servings"}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="rounded-full bg-secondary px-6 py-3 text-base font-semibold text-primary hover:brightness-110"
              onClick={restart}
            >
              Cook again
            </button>
            <button
              type="button"
              className="rounded-full border-2 border-primary px-6 py-3 text-base font-semibold hover:bg-primary/5"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <section
          className="flex min-h-0 flex-1 cursor-pointer touch-pan-y flex-col px-5 py-6 sm:px-8"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            pointer.current.moved = true;
          }}
        >
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-bold text-primary sm:h-20 sm:w-20 sm:text-3xl"
              aria-hidden="true"
            >
              {stepNumber}
            </span>
            <p className="mt-6 max-w-3xl text-center text-2xl font-medium leading-snug sm:text-3xl md:text-4xl">
              {current}
            </p>
            <p className="mt-8 text-sm font-medium text-neutral-500">
              Tap left for the previous step · right for the next
            </p>
          </div>
        </section>
      )}

      {!done && stepDurations.length > 0 && (
        <div className="shrink-0 px-4 pb-3 sm:px-6">
          <StepTimerButtons
            durations={stepDurations}
            stepIndex={index}
            timers={timers}
            now={now}
            onStart={onStartTimer}
            onCancel={onCancelTimer}
            large
          />
        </div>
      )}

      <footer className="shrink-0 border-t border-primary/10 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="rounded-full border-2 border-primary px-3 py-2.5 text-sm font-semibold hover:bg-primary/5 sm:px-4 disabled:opacity-40"
            onClick={() => setShowIngredients((open) => !open)}
            aria-expanded={showIngredients}
            aria-controls="cook-mode-ingredients"
          >
            Ingredients
          </button>
          <button
            type="button"
            className="ml-auto rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold hover:bg-primary/5 disabled:opacity-40"
            onClick={goPrev}
            disabled={index === 0}
          >
            Back
          </button>
          {done ? (
            <button
              type="button"
              className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary hover:brightness-110"
              onClick={onClose}
            >
              Done
            </button>
          ) : (
            <button
              type="button"
              className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary hover:brightness-110"
              onClick={goNext}
            >
              {index < total - 1 ? "Next" : "Finish"}
            </button>
          )}
        </div>
      </footer>

      {showIngredients && (
        <div className="absolute inset-0 z-10 flex flex-col justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-primary/40"
            aria-label="Close ingredients"
            onClick={() => setShowIngredients(false)}
          />
          <div
            id="cook-mode-ingredients"
            className="relative max-h-[70vh] overflow-y-auto rounded-t-3xl bg-white px-5 py-5 shadow-xl"
            style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
          >
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h3 className="text-lg font-semibold">
                Ingredients
                <span className="ml-2 text-sm font-normal text-neutral-500">
                  for {servings}
                </span>
              </h3>
              <button
                type="button"
                className="text-sm font-semibold text-secondary hover:underline"
                onClick={() => setShowIngredients(false)}
              >
                Hide
              </button>
            </div>
            {ingredients.length === 0 ? (
              <p className="text-neutral-600">No ingredients listed.</p>
            ) : (
              <ul className="space-y-3 text-lg text-neutral-800">
                {ingredients.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      className="mt-2 h-2 w-2 shrink-0 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
