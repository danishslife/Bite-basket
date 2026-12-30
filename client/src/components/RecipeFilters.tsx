import { useEffect, useRef, useState } from "react";
import type { RecipeFacets } from "../types";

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
    <div className="recipe_discover">
      <div className="recipe_filter_bar">
        <div className="recipe_search_wrap">
          <label htmlFor="recipe-search" className="visually-hidden">
            Search recipes
          </label>
          <svg
            className="recipe_search_icon"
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
            className="recipe_search_input"
            type="search"
            placeholder="Search recipes…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="recipe_filter_controls">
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

      <div className="recipe_results_meta">
        <p>
          {total === 0
            ? "No recipes found"
            : `${total} recipe${total === 1 ? "" : "s"}`}
        </p>
        <div className="recipe_results_actions">
          <select
            className="recipe_sort_select"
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
              className="recipe_clear_filters"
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
    <div
      className={`recipe_filter_dropdown${value ? " is-set" : ""}`}
      ref={rootRef}
    >
      <button
        type="button"
        className="recipe_filter_select"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        {selected?.label ?? placeholder}
      </button>
      {open && (
        <ul className="recipe_filter_menu" role="listbox" aria-label={ariaLabel}>
          {options.map((item) => (
            <li key={item.value}>
              <button
                type="button"
                role="option"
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
