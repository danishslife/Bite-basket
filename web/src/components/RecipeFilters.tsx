"use client";

import { useEffect, useRef, useState } from "react";
import type { RecipeFacets } from "@/types";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "relevant", label: "Most relevant" },
  { value: "rating", label: "Highest rated" },
  { value: "quick", label: "Quickest" },
] as const;

export const TIME_OPTIONS = [
  { value: "30", label: "≤ 30 min" },
  { value: "45", label: "≤ 45 min" },
  { value: "60", label: "≤ 60 min" },
] as const;

interface RecipeFiltersProps {
  search: string;
  cuisine: string;
  difficulty: string;
  mealType: string;
  maxTime: string;
  sort: string;
  facets: RecipeFacets | null;
  total: number;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onCuisineChange: (value: string) => void;
  onDifficultyChange: (value: string) => void;
  onMealTypeChange: (value: string) => void;
  onMaxTimeChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onClear: () => void;
}

export const RecipeFilters = ({
  search,
  cuisine,
  difficulty,
  mealType,
  maxTime,
  sort,
  facets,
  total,
  hasActiveFilters,
  onSearchChange,
  onCuisineChange,
  onDifficultyChange,
  onMealTypeChange,
  onMaxTimeChange,
  onSortChange,
  onClear,
}: RecipeFiltersProps) => {
  const difficulties = facets?.difficulties ?? ["Easy", "Medium", "Hard"];
  const mealTypes = facets?.mealTypes ?? [];
  const cuisines = facets?.cuisines ?? [];

  return (
    <div className="mb-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-xl flex-1">
          <label htmlFor="recipe-search" className="sr-only">
            Search recipes
          </label>
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="recipe-search"
            className="w-full rounded-full border border-neutral-200 bg-white py-3 pr-4 pl-10 text-sm outline-none ring-secondary focus:ring-2"
            type="search"
            placeholder="Search recipes…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterSelect
            placeholder="Cuisine"
            ariaLabel="Filter by cuisine"
            value={cuisine}
            onChange={onCuisineChange}
            options={cuisines.map((item) => ({ value: item, label: item }))}
          />
          <FilterSelect
            placeholder="Difficulty"
            ariaLabel="Filter by difficulty"
            value={difficulty}
            onChange={onDifficultyChange}
            options={difficulties.map((item) => ({ value: item, label: item }))}
          />
          {mealTypes.length > 0 && (
            <FilterSelect
              placeholder="Meal"
              ariaLabel="Filter by meal"
              value={mealType}
              onChange={onMealTypeChange}
              options={mealTypes.map((item) => ({ value: item, label: item }))}
            />
          )}
          <FilterSelect
            placeholder="Time"
            ariaLabel="Filter by time"
            value={maxTime}
            onChange={onMaxTimeChange}
            options={TIME_OPTIONS.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-neutral-700">
          {total === 0
            ? "No recipes found"
            : `${total} recipe${total === 1 ? "" : "s"}`}
        </p>
        <div className="flex items-center gap-3">
          <select
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-secondary"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort recipes"
          >
            {SORT_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              className="font-semibold text-secondary underline-offset-2 hover:underline"
              onClick={onClear}
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

function FilterSelect({
  placeholder,
  ariaLabel,
  value,
  onChange,
  options,
}: {
  placeholder: string;
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((item) => item.value === value);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const choose = (next: string) => {
    onChange(next === value ? "" : next);
    setOpen(false);
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className={`min-w-[120px] rounded-full border px-4 py-2.5 text-left text-sm transition ${
          value
            ? "border-secondary bg-secondary/10 font-medium text-primary"
            : "border-neutral-200 bg-white text-neutral-700"
        }`}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        {selected?.label ?? placeholder}
      </button>
      {open && (
        <ul
          className="absolute z-20 mt-1 max-h-60 min-w-full overflow-auto rounded-xl border border-neutral-200 bg-white py-1 shadow-lg"
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((item) => (
            <li key={item.value}>
              <button
                type="button"
                role="option"
                className={`block w-full px-4 py-2 text-left text-sm hover:bg-[#faf4f5] ${
                  value === item.value ? "font-semibold text-secondary" : ""
                }`}
                aria-selected={value === item.value}
                onClick={() => choose(item.value)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}