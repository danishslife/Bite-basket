"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KitchenTimer } from "@/hooks/useKitchenTimers";
import {
  KitchenTimerStrip,
  StepTimerButtons,
} from "@/components/KitchenTimers";
import { extractStepDurations, type StepDuration } from "@/utils/stepTimers";

interface CookModeNote {
  _id: string;
  body: string;
}

interface CookModeProps {
  recipeName: string;
  steps: string[];
  ingredients: string[];
  servings: number;
  notes: CookModeNote[];
  canAddNote: boolean;
  noteSaving: boolean;
  onAddNote: (body: string) => Promise<void>;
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
  notes,
  canAddNote,
  noteSaving,
  onAddNote,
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
  const [sheet, setSheet] = useState<"ingredients" | "notes" | null>(null);
  const [doneNote, setDoneNote] = useState("");
  const [doneNoteSaved, setDoneNoteSaved] = useState(false);
  const [doneNoteError, setDoneNoteError] = useState("");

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
    setSheet(null);
    setIndex((prev) => Math.min(prev + 1, total));
  }, [total]);

  const goPrev = useCallback(() => {
    setSheet(null);
    setIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const restart = useCallback(() => {
    setSheet(null);
    setDoneNote("");
    setDoneNoteSaved(false);
    setDoneNoteError("");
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
      const inField =
        event.target instanceof HTMLElement &&
        event.target.closest("button, a, [role='button'], textarea, input, select");

      if (event.key === "Escape") {
        if (sheet) {
          setSheet(null);
          return;
        }
        if (
          event.target instanceof HTMLElement &&
          event.target.closest("textarea, input")
        ) {
          return;
        }
        onClose();
        return;
      }
      if (inField) return;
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
        event.preventDefault();
        if (done) onClose();
        else goNext();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, goNext, goPrev, onClose, sheet]);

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
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-4 text-center">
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
          {canAddNote && (
            <form
              className="mt-6 w-full max-w-md text-left"
              onSubmit={async (e) => {
                e.preventDefault();
                const text = doneNote.trim();
                if (!text) return;
                setDoneNoteError("");
                try {
                  await onAddNote(text);
                  setDoneNote("");
                  setDoneNoteSaved(true);
                } catch {
                  setDoneNoteError("Could not save that note.");
                }
              }}
            >
              <label
                htmlFor="cook-done-note"
                className="text-sm font-semibold text-primary"
              >
                Note for next time
                <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Private
                </span>
              </label>
              <textarea
                id="cook-done-note"
                value={doneNote}
                onChange={(e) => {
                  setDoneNote(e.target.value);
                  setDoneNoteSaved(false);
                }}
                maxLength={400}
                rows={3}
                placeholder="Kids liked this, use less salt…"
                className="mt-2 w-full rounded-lg border-2 border-neutral-200 bg-white px-4 py-3 text-base outline-none focus:border-secondary"
              />
              {doneNoteSaved && (
                <p className="mt-2 text-sm text-neutral-600">
                  Saved — it will still be here the next time you cook this.
                </p>
              )}
              {doneNoteError && (
                <p className="mt-2 text-sm text-red-700">{doneNoteError}</p>
              )}
              <button
                type="submit"
                disabled={noteSaving || !doneNote.trim()}
                className="mt-3 rounded-full bg-secondary px-5 py-2 text-sm font-semibold text-primary disabled:opacity-60"
              >
                {noteSaving ? "Saving…" : "Save private note"}
              </button>
            </form>
          )}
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
            onClick={() =>
              setSheet((open) => (open === "ingredients" ? null : "ingredients"))
            }
            aria-expanded={sheet === "ingredients"}
            aria-controls="cook-mode-ingredients"
          >
            Ingredients
          </button>
          <button
            type="button"
            className="rounded-full border-2 border-primary px-3 py-2.5 text-sm font-semibold hover:bg-primary/5 sm:px-4"
            onClick={() =>
              setSheet((open) => (open === "notes" ? null : "notes"))
            }
            aria-expanded={sheet === "notes"}
            aria-controls="cook-mode-notes"
          >
            Notes
            {notes.length > 0 ? ` (${notes.length})` : ""}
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

      {sheet === "ingredients" && (
        <div className="absolute inset-0 z-10 flex flex-col justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-primary/40"
            aria-label="Close ingredients"
            onClick={() => setSheet(null)}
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
                onClick={() => setSheet(null)}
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

      {sheet === "notes" && (
        <div className="absolute inset-0 z-10 flex flex-col justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-primary/40"
            aria-label="Close notes"
            onClick={() => setSheet(null)}
          />
          <div
            id="cook-mode-notes"
            className="relative max-h-[70vh] overflow-y-auto rounded-t-3xl bg-white px-5 py-5 shadow-xl"
            style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
          >
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h3 className="text-lg font-semibold">
                Your notes
                <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-secondary">
                  Private
                </span>
              </h3>
              <button
                type="button"
                className="text-sm font-semibold text-secondary hover:underline"
                onClick={() => setSheet(null)}
              >
                Hide
              </button>
            </div>
            {!canAddNote ? (
              <p className="text-neutral-600">
                Sign in to keep private notes on this recipe.
              </p>
            ) : notes.length === 0 ? (
              <p className="text-neutral-600">
                No notes yet. Finish cooking to add one for next time.
              </p>
            ) : (
              <ul className="space-y-3 text-lg text-neutral-800">
                {notes.map((note) => (
                  <li key={note._id} className="flex gap-3">
                    <span
                      className="mt-2 h-2 w-2 shrink-0 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                    <span className="whitespace-pre-wrap">{note.body}</span>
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
