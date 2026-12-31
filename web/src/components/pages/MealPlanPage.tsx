"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { RecipePhoto } from "@/components/RecipePhoto";
import { useMealPlan } from "@/hooks/useMealPlan";
import { addGroceryItems } from "@/utils/grocery";
import {
  formatSlotLabel,
  recipeToPlannedMeal,
  todayIso,
  type PlannedMeal,
} from "@/utils/mealPlan";
import { groceryEntriesFromPlan } from "@/utils/planGrocery";
import type { Recipe, RecipeListResponse } from "@/types";

const DRAG_TYPE = "application/json";

function parseDragMeal(event: React.DragEvent): PlannedMeal | null {
  const raw =
    event.dataTransfer.getData(DRAG_TYPE) ||
    event.dataTransfer.getData("text/plain");
  if (!raw) return null;
  try {
    const meal = JSON.parse(raw) as PlannedMeal;
    if (!meal?.recipeId || !meal.name) return null;
    return meal;
  } catch {
    return null;
  }
}

export function MealPlanPage() {
  const { user } = useAuth();
  const { slots, plannedCount, setSlot, clearSlot, clearWeek } = useMealPlan();
  const [selected, setSelected] = useState<PlannedMeal | null>(null);
  const [pickerDate, setPickerDate] = useState<string | null>(null);
  const [dropDate, setDropDate] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Recipe[]>([]);
  const [searching, setSearching] = useState(false);
  const [groceryMessage, setGroceryMessage] = useState("");

  const saved = useMemo(
    () => (user?.bookmarks ?? []).filter((recipe) => recipe?._id),
    [user?.bookmarks],
  );

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get<RecipeListResponse>("/recipes", {
          params: { search: query, limit: 8, page: 1 },
        });
        if (!cancelled) setSearchResults(data.recipes ?? []);
      } catch {
        if (!cancelled) setSearchResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [search]);

  const toggleSelected = (meal: PlannedMeal) => {
    setSelected((current) =>
      current?.recipeId === meal.recipeId ? null : meal,
    );
  };

  const placeMeal = (date: string, meal: PlannedMeal) => {
    setSlot(date, meal);
    setSelected(null);
    setPickerDate(null);
    setGroceryMessage("");
  };

  const onSlotClick = (date: string) => {
    if (selected) {
      placeMeal(date, selected);
      return;
    }
    setPickerDate((current) => (current === date ? null : date));
  };

  const sendToGrocery = () => {
    const added = addGroceryItems(groceryEntriesFromPlan(slots));
    setGroceryMessage(
      added === 0
        ? "Those ingredients are already on your grocery list."
        : added === 1
          ? "Added 1 ingredient to your grocery list."
          : `Added ${added} ingredients to your grocery list.`,
    );
  };

  const pickerRecipes = search.trim().length >= 2 ? searchResults : saved;

  return (
    <div className="mx-auto max-w-[1300px] px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
        Plan
      </p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">This week</h1>
          <p className="mt-2 max-w-2xl text-neutral-600">
            Drag a recipe onto a day, or tap a recipe then a day. When the week
            looks right, dump every ingredient into your grocery list.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {plannedCount > 0 && (
            <button
              type="button"
              className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5"
              onClick={() => {
                clearWeek();
                setSelected(null);
                setGroceryMessage("");
              }}
            >
              Clear week
            </button>
          )}
          <button
            type="button"
            className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary hover:brightness-110 disabled:opacity-50"
            disabled={plannedCount === 0}
            onClick={sendToGrocery}
          >
            Add week to grocery list
          </button>
        </div>
      </div>

      {groceryMessage && (
        <p className="mt-4 text-sm text-neutral-700">
          {groceryMessage}{" "}
          <Link href="/grocery" className="font-semibold text-secondary underline">
            View list
          </Link>
        </p>
      )}

      {selected && (
        <p className="mt-4 rounded-2xl bg-light-pink px-4 py-3 text-sm text-primary">
          Tap a day to add{" "}
          <strong>{selected.name}</strong>
          .{" "}
          <button
            type="button"
            className="font-semibold text-secondary hover:underline"
            onClick={() => setSelected(null)}
          >
            Cancel
          </button>
        </p>
      )}

      {slots.length === 0 ? (
        <p className="mt-8 text-neutral-600">Loading this week…</p>
      ) : (
      <ol className="mt-8 flex gap-3 overflow-x-auto pb-2">
        {slots.map((slot) => {
          const label = formatSlotLabel(slot.date, todayIso());
          const isPicker = pickerDate === slot.date;
          const isDrop = dropDate === slot.date;
          return (
            <li
              key={slot.date}
              className="w-[9.5rem] shrink-0 sm:w-40"
            >
              <div
                className={`flex min-h-[13.5rem] flex-col overflow-hidden rounded-2xl border-2 bg-white transition ${
                  isDrop || isPicker
                    ? "border-secondary"
                    : label.isToday
                      ? "border-primary/30"
                      : "border-neutral-200"
                } ${selected ? "ring-offset-2" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDropDate(slot.date);
                }}
                onDragLeave={() =>
                  setDropDate((current) =>
                    current === slot.date ? null : current,
                  )
                }
                onDrop={(event) => {
                  event.preventDefault();
                  setDropDate(null);
                  const meal = parseDragMeal(event);
                  if (meal) placeMeal(slot.date, meal);
                }}
              >
                <button
                  type="button"
                  className="flex flex-1 flex-col text-left"
                  onClick={() => onSlotClick(slot.date)}
                  aria-label={
                    slot.meal
                      ? `${label.weekday}: ${slot.meal.name}. Tap to replace.`
                      : `${label.weekday}: empty. Tap to add a recipe.`
                  }
                >
                  <div className="px-3 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                      {label.weekday}
                    </p>
                    <p className="text-sm text-neutral-500">{label.monthDay}</p>
                  </div>
                  {slot.meal ? (
                    <div className="relative mx-3 mt-3 h-24 overflow-hidden rounded-xl">
                      <RecipePhoto
                        src={slot.meal.image}
                        alt=""
                        sizes="160px"
                      />
                    </div>
                  ) : (
                    <div className="mx-3 mt-3 flex h-24 items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-light-pink px-2 text-center text-xs text-neutral-500">
                      Drop or tap to add
                    </div>
                  )}
                  <p className="mt-2 line-clamp-2 px-3 pb-3 text-sm font-semibold text-primary">
                    {slot.meal?.name ?? "Open night"}
                  </p>
                </button>
                {slot.meal && (
                  <button
                    type="button"
                    className="border-t border-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-500 hover:text-red-700"
                    onClick={() => {
                      clearSlot(slot.date);
                      setGroceryMessage("");
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      )}

      {pickerDate && !selected && (
        <SlotPicker
          date={pickerDate}
          recipes={pickerRecipes}
          searching={searching}
          search={search}
          onSearch={setSearch}
          signedIn={!!user}
          savedCount={saved.length}
          onPick={(recipe) => placeMeal(pickerDate, recipeToPlannedMeal(recipe))}
          onClose={() => setPickerDate(null)}
        />
      )}

      <section className="mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-primary">Your pile</h2>
            <p className="mt-1 text-sm text-neutral-600">
              Saved recipes — drag onto a day, or tap then tap a slot.
            </p>
          </div>
          <label className="block min-w-[16rem] flex-1 sm:max-w-xs">
            <span className="sr-only">Search recipes to add</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search recipes to add…"
              className="w-full rounded-full border-2 border-neutral-200 px-4 py-2 text-sm outline-none focus:border-secondary"
            />
          </label>
        </div>

        {search.trim().length >= 2 ? (
          searching ? (
            <p className="text-neutral-600">Searching…</p>
          ) : pickerRecipes.length === 0 ? (
            <p className="text-neutral-600">No recipes match that search.</p>
          ) : (
            <RecipePile
              recipes={pickerRecipes}
              selectedId={selected?.recipeId}
              onSelect={toggleSelected}
            />
          )
        ) : saved.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center">
            <p className="text-neutral-700">
              {user
                ? "You haven’t saved any recipes yet."
                : "Sign in to use your saved recipes as a pile."}
            </p>
            <p className="mt-2 text-sm text-neutral-600">
              Search above, or save recipes from the home page, then drop them
              onto a day.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {!user && (
                <Link
                  href="/login"
                  className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary"
                >
                  Sign in
                </Link>
              )}
              <Link
                href="/"
                className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary"
              >
                Browse recipes
              </Link>
            </div>
          </div>
        ) : (
          <RecipePile
            recipes={saved}
            selectedId={selected?.recipeId}
            onSelect={toggleSelected}
          />
        )}
      </section>
    </div>
  );
}

function RecipePile({
  recipes,
  selectedId,
  onSelect,
}: {
  recipes: Recipe[];
  selectedId?: string;
  onSelect: (meal: PlannedMeal) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {recipes.map((recipe) => {
        const meal = recipeToPlannedMeal(recipe);
        const selected = selectedId === recipe._id;
        return (
          <li key={recipe._id}>
            <button
              type="button"
              draggable
              onDragStart={(event) => {
                const payload = JSON.stringify(meal);
                event.dataTransfer.setData(DRAG_TYPE, payload);
                event.dataTransfer.setData("text/plain", payload);
                event.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => onSelect(meal)}
              aria-pressed={selected}
              className={`w-full overflow-hidden rounded-2xl bg-light-pink text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md [&_img]:pointer-events-none ${
                selected ? "ring-2 ring-secondary ring-offset-2" : ""
              }`}
            >
              <div className="relative aspect-[4/3]">
                <RecipePhoto src={recipe.image} alt="" sizes="200px" />
              </div>
              <p className="truncate px-3 py-2 text-sm font-semibold text-primary">
                {recipe.name}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function SlotPicker({
  date,
  recipes,
  searching,
  search,
  onSearch,
  signedIn,
  savedCount,
  onPick,
  onClose,
}: {
  date: string;
  recipes: Recipe[];
  searching: boolean;
  search: string;
  onSearch: (value: string) => void;
  signedIn: boolean;
  savedCount: number;
  onPick: (recipe: Recipe) => void;
  onClose: () => void;
}) {
  const label = formatSlotLabel(date, todayIso());
  return (
    <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-primary">
          Add to {label.weekday}
          <span className="ml-2 text-sm font-normal text-neutral-500">
            {label.monthDay}
          </span>
        </h2>
        <button
          type="button"
          className="text-sm font-semibold text-secondary hover:underline"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <label className="mt-4 block max-w-md">
        <span className="sr-only">Search recipes</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search recipes…"
          className="w-full rounded-full border-2 border-neutral-200 px-4 py-2 text-sm outline-none focus:border-secondary"
        />
      </label>
      {searching ? (
        <p className="mt-4 text-neutral-600">Searching…</p>
      ) : recipes.length === 0 ? (
        <p className="mt-4 text-sm text-neutral-600">
          {search.trim().length >= 2
            ? "No recipes match that search."
            : signedIn && savedCount === 0
              ? "Save a recipe first, or search to add one."
              : "Search for a recipe, or sign in to use your saved pile."}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {recipes.map((recipe) => (
            <li key={recipe._id}>
              <button
                type="button"
                className="w-full overflow-hidden rounded-2xl bg-light-pink text-left hover:brightness-95"
                onClick={() => onPick(recipe)}
              >
                <div className="relative aspect-[4/3]">
                  <RecipePhoto src={recipe.image} alt="" sizes="200px" />
                </div>
                <p className="truncate px-3 py-2 text-sm font-semibold text-primary">
                  {recipe.name}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
