import type { Recipe } from "@/types";

export type PlannedMeal = {
  recipeId: string;
  name: string;
  image: string;
  ingredients: string[];
  servings: number;
};

export type MealPlanSlot = {
  date: string;
  meal: PlannedMeal | null;
};

const KEY = "bitebasket.mealplan.v1";
const CHANGE = "bitebasket:mealplan";
const KEEP_DAYS = 14;

let cacheRaw = "";
let cache: Record<string, PlannedMeal> = {};

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function weekDates(from = new Date()): string[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Array.from({ length: 7 }, (_, i) => toIsoDate(addDays(start, i)));
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

function isPlannedMeal(value: unknown): value is PlannedMeal {
  if (!value || typeof value !== "object") return false;
  const meal = value as PlannedMeal;
  return (
    typeof meal.recipeId === "string" &&
    typeof meal.name === "string" &&
    Array.isArray(meal.ingredients)
  );
}

function parse(raw: string): Record<string, PlannedMeal> {
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const out: Record<string, PlannedMeal> = {};
    for (const [date, meal] of Object.entries(data)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && isPlannedMeal(meal)) {
        out[date] = {
          recipeId: meal.recipeId,
          name: meal.name,
          image: typeof meal.image === "string" ? meal.image : "",
          ingredients: meal.ingredients.filter(
            (line): line is string => typeof line === "string" && line.trim().length > 0,
          ),
          servings:
            typeof meal.servings === "number" && meal.servings > 0
              ? meal.servings
              : 1,
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

function prune(plan: Record<string, PlannedMeal>): Record<string, PlannedMeal> {
  const cutoff = toIsoDate(addDays(new Date(), -KEEP_DAYS));
  const next: Record<string, PlannedMeal> = {};
  for (const [date, meal] of Object.entries(plan)) {
    if (date >= cutoff) next[date] = meal;
  }
  return next;
}

export function readMealPlan(): Record<string, PlannedMeal> {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(KEY) ?? "{}";
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  cache = parse(raw);
  return cache;
}

function writeMealPlan(plan: Record<string, PlannedMeal>) {
  const next = prune(plan);
  cache = next;
  cacheRaw = JSON.stringify(next);
  localStorage.setItem(KEY, cacheRaw);
  window.dispatchEvent(new Event(CHANGE));
}

export function subscribeMealPlan(onStoreChange: () => void) {
  const onChange = () => onStoreChange();
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

export function recipeToPlannedMeal(recipe: Recipe): PlannedMeal {
  return {
    recipeId: recipe._id,
    name: recipe.name,
    image: recipe.image ?? "",
    ingredients: recipe.ingredients ?? [],
    servings: recipe.servings > 0 ? recipe.servings : 1,
  };
}

export function setMealOnDate(date: string, meal: PlannedMeal) {
  writeMealPlan({ ...readMealPlan(), [date]: meal });
}

export function clearMealOnDate(date: string) {
  const next = { ...readMealPlan() };
  delete next[date];
  writeMealPlan(next);
}

export function clearMealPlanWeek(dates: string[]) {
  const next = { ...readMealPlan() };
  for (const date of dates) delete next[date];
  writeMealPlan(next);
}

export function formatSlotLabel(iso: string, today = todayIso()) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const tomorrow = toIsoDate(addDays(new Date(), 1));
  const weekday =
    iso === today
      ? "Today"
      : iso === tomorrow
        ? "Tomorrow"
        : date.toLocaleDateString(undefined, { weekday: "short" });
  return {
    weekday,
    monthDay: date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    isToday: iso === today,
  };
}
