"use client";

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 48;

interface ServingsControlProps {
  value: number;
  onStep: (delta: number) => void;
}

export function ServingsControl({ value, onStep }: ServingsControlProps) {

  const btnClass =
    "flex h-7 w-7 items-center justify-center rounded-full border border-neutral-300 text-base font-semibold text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          className={`${btnClass} print:hidden`}
          aria-label="Fewer servings"
          disabled={value <= MIN_SERVINGS}
          onClick={() => onStep(-1)}
        >
          −
        </button>
        <span
          className="min-w-[1.75rem] text-sm font-semibold tabular-nums text-primary"
          aria-live="polite"
          aria-atomic="true"
        >
          {value}
        </span>
        <button
          type="button"
          className={`${btnClass} print:hidden`}
          aria-label="More servings"
          disabled={value >= MAX_SERVINGS}
          onClick={() => onStep(1)}
        >
          +
        </button>
      </div>
      <span className="text-xs uppercase tracking-wide text-neutral-500">
        Servings
      </span>
    </div>
  );
}
