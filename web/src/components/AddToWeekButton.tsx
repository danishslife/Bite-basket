"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useMealPlan } from "@/hooks/useMealPlan";
import {
  formatSlotLabel,
  recipeToPlannedMeal,
  todayIso,
} from "@/utils/mealPlan";
import type { Recipe } from "@/types";

const outlineBtn =
  "inline-flex rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5";

export function AddToWeekButton({ recipe }: { recipe: Recipe }) {
  const { slots, setSlot, clearSlot } = useMealPlan();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const meal = recipeToPlannedMeal(recipe);
  const plannedDates = slots
    .filter((slot) => slot.meal?.recipeId === recipe._id)
    .map((slot) => slot.date);
  const plannedLabel =
    plannedDates.length === 0
      ? null
      : plannedDates.length === 1
        ? formatSlotLabel(plannedDates[0]).weekday
        : `${plannedDates.length} days`;

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className={outlineBtn}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        {plannedLabel ? `This week · ${plannedLabel}` : "This week"}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-30 mt-2 w-64 rounded-2xl border border-neutral-200 bg-white p-2 shadow-lg"
        >
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Add to a day
          </p>
          <ul>
            {slots.map((slot) => {
              const label = formatSlotLabel(slot.date, todayIso());
              const taken = slot.meal?.recipeId === recipe._id;
              return (
                <li key={slot.date}>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-light-pink"
                    onClick={() => {
                      if (taken) clearSlot(slot.date);
                      else setSlot(slot.date, meal);
                      setOpen(false);
                    }}
                  >
                    <span>
                      <span className="font-semibold text-primary">
                        {label.weekday}
                      </span>
                      <span className="ml-2 text-neutral-500">
                        {label.monthDay}
                      </span>
                    </span>
                    <span className="truncate text-xs text-neutral-500">
                      {taken
                        ? "Remove"
                        : slot.meal
                          ? slot.meal.name
                          : "Empty"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Link
            href="/plan"
            className="mt-1 block rounded-xl px-3 py-2 text-sm font-semibold text-secondary hover:bg-light-pink"
            onClick={() => setOpen(false)}
          >
            Open this week
          </Link>
        </div>
      )}
    </div>
  );
}
