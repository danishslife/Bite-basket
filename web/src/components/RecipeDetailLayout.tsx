"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Recipe } from "@/types";
import { RecipePhoto } from "@/components/RecipePhoto";
import { RecipeShareButton } from "@/components/RecipeShareButton";
import { AddToWeekButton } from "@/components/AddToWeekButton";
import {
  MAX_SERVINGS,
  MIN_SERVINGS,
  ServingsControl,
} from "@/components/ServingsControl";
import { scaleIngredientList } from "@/utils/scaleIngredients";
import { addGroceryItems } from "@/utils/grocery";
import { CookMode } from "@/components/CookMode";
import {
  KitchenTimerStrip,
  StepTimerButtons,
} from "@/components/KitchenTimers";
import { useKitchenTimers } from "@/hooks/useKitchenTimers";
import { useWakeLock } from "@/hooks/useWakeLock";
import { extractStepDurations } from "@/utils/stepTimers";
import { RecipeNotes } from "@/components/RecipeNotes";
import { useRecipeNotes } from "@/hooks/useRecipeNotes";

interface RecipeDetailLayoutProps {
  recipe: Recipe;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
  bookmarkLoading?: boolean;
  ownerActions?: React.ReactNode;
  onRate?: (stars: number) => void;
  rateLoading?: boolean;
  below?: React.ReactNode;
}

const outlineBtn =
  "inline-flex rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5";

function allIndexes(length: number) {
  return new Set(Array.from({ length }, (_, i) => i));
}

export const RecipeDetailLayout = ({
  recipe,
  bookmarked,
  onToggleBookmark,
  bookmarkLoading,
  ownerActions,
  onRate,
  rateLoading,
  below,
}: RecipeDetailLayoutProps) => {
  const originalServings = recipe.servings > 0 ? recipe.servings : 1;
  const [servings, setServings] = useState(originalServings);
  const [selected, setSelected] = useState<Set<number>>(() =>
    allIndexes(recipe.ingredients.length),
  );
  const [groceryMessage, setGroceryMessage] = useState("");
  const [cookModeOpen, setCookModeOpen] = useState(false);
  const { timers, now, startTimer, cancelTimer, clearTimers } =
    useKitchenTimers();
  const liveTimer = timers.some((timer) => !timer.ringing);
  const {
    signedIn,
    notes,
    loading: notesLoading,
    error: notesError,
    adding: notesAdding,
    savingId: notesSavingId,
    addNote,
    updateNote,
    deleteNote,
  } = useRecipeNotes(recipe._id);

  useWakeLock(cookModeOpen || liveTimer);

  useEffect(() => {
    setServings(originalServings);
    setSelected(allIndexes(recipe.ingredients.length));
    setGroceryMessage("");
  }, [recipe._id, originalServings, recipe.ingredients.length]);

  useEffect(() => {
    setCookModeOpen(false);
    clearTimers();
  }, [recipe._id, clearTimers]);

  const scaled = servings !== originalServings;
  const ingredients = useMemo(
    () => scaleIngredientList(recipe.ingredients, originalServings, servings),
    [recipe.ingredients, originalServings, servings],
  );

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const ratingCount = recipe.ratingCount ?? 0;
  const showAverage = recipe.rating > 0;
  const selectedCount = selected.size;

  const toggleIngredient = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const addSelectedToGrocery = () => {
    const added = addGroceryItems(
      ingredients
        .map((text, index) => ({ text, index }))
        .filter(({ index }) => selected.has(index))
        .map(({ text }) => ({
          text,
          recipeId: recipe._id,
          recipeName: recipe.name,
        })),
    );
    setGroceryMessage(
      added === 0
        ? "Those items are already on your list."
        : added === 1
          ? "Added 1 item to your grocery list."
          : `Added ${added} items to your grocery list.`,
    );
  };

  return (
    <article>
      <header className="relative min-h-[280px] overflow-hidden print:min-h-0 md:min-h-[380px]">
        <div className="absolute inset-0 print:hidden">
          <RecipePhoto src={recipe.image} alt="" variant="hero" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
        </div>
        <div className="relative mx-auto flex min-h-[280px] max-w-[1300px] flex-col justify-end px-5 pb-10 print:min-h-0 print:pt-6 print:pb-4 md:min-h-[380px]">
          {recipe.mealType?.length > 0 && (
            <p className="mb-2 text-sm uppercase tracking-wide text-secondary print:text-neutral-600">
              {recipe.mealType.slice(0, 2).join(" · ")}
            </p>
          )}
          <h1 className="text-3xl font-bold text-white print:text-primary md:text-5xl">
            {recipe.name}
          </h1>
          <p className="mt-2 text-white/90 print:text-neutral-800">
            By{" "}
            {recipe.postedBy?._id ? (
              <Link
                href={`/chefs/${recipe.postedBy._id}`}
                className="font-semibold text-secondary hover:underline print:text-primary"
              >
                {recipe.postedBy.name}
              </Link>
            ) : (
              <span className="font-semibold text-secondary print:text-primary">
                {recipe.postedBy?.name ?? "Community chef"}
              </span>
            )}
          </p>
          <p className="mt-2 hidden text-sm text-neutral-600 print:block">
            {servings} serving{servings === 1 ? "" : "s"} · {totalTime} min ·{" "}
            {recipe.cuisine}
          </p>
        </div>
      </header>

      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1300px] flex-col gap-4 px-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-4 md:gap-6">
            <RecipeStat label="Total" value={`${totalTime} min`} />
            <RecipeStat label="Prep" value={`${recipe.prepTimeMinutes} min`} />
            <RecipeStat label="Cook" value={`${recipe.cookTimeMinutes} min`} />
            <ServingsControl
              value={servings}
              onStep={(delta) =>
                setServings((prev) =>
                  Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, prev + delta)),
                )
              }
            />
            <RecipeStat label="Difficulty" value={recipe.difficulty} />
            {recipe.caloriesPerServing > 0 && (
              <RecipeStat
                label="Calories"
                value={`${recipe.caloriesPerServing} / serving`}
              />
            )}
            {showAverage && (
              <RecipeStat
                label="Rating"
                value={
                  ratingCount > 0
                    ? `★ ${recipe.rating.toFixed(1)} (${ratingCount})`
                    : `★ ${recipe.rating.toFixed(1)}`
                }
              />
            )}
          </div>

          <div className="no-print flex flex-wrap gap-3">
            {ownerActions}
            {onToggleBookmark && (
              <button
                type="button"
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  bookmarked
                    ? "bg-primary text-white"
                    : "bg-secondary text-primary hover:brightness-110"
                } disabled:opacity-60`}
                onClick={onToggleBookmark}
                disabled={bookmarkLoading}
              >
                {bookmarkLoading
                  ? "Saving…"
                  : bookmarked
                    ? "Saved"
                    : "Save recipe"}
              </button>
            )}
            <AddToWeekButton recipe={recipe} />
            <RecipeShareButton name={recipe.name} />
            {recipe.instructions.length > 0 && (
              <button
                type="button"
                className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-primary transition hover:brightness-110"
                onClick={() => setCookModeOpen(true)}
                aria-haspopup="dialog"
              >
                Cook mode
              </button>
            )}
            <button
              type="button"
              className={outlineBtn}
              onClick={() => window.print()}
            >
              Print
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1300px] px-5 py-10">
        <section
          className="no-print mb-8 rounded-2xl bg-[#faf4f5] p-6"
          aria-label="Recipe rating"
        >
          {showAverage ? (
            <p className="text-neutral-800">
              <span className="text-secondary" aria-hidden="true">
                ★
              </span>{" "}
              <strong>{recipe.rating.toFixed(1)}</strong>
              {ratingCount > 0 && (
                <span className="text-neutral-600">
                  {" "}
                  · {ratingCount} {ratingCount === 1 ? "rating" : "ratings"}
                </span>
              )}
            </p>
          ) : (
            <p className="text-neutral-600">No ratings yet — be the first.</p>
          )}
          {onRate ? (
            <div className="mt-4">
              <span className="mr-3 text-sm font-medium text-primary">Your rating</span>
              <div
                className="mt-2 inline-flex gap-1"
                role="group"
                aria-label="Rate 1 to 5 stars"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`text-2xl transition ${
                      (recipe.userRating ?? 0) >= star
                        ? "text-secondary"
                        : "text-neutral-300 hover:text-secondary/70"
                    }`}
                    disabled={rateLoading}
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    aria-pressed={(recipe.userRating ?? 0) >= star}
                    onClick={() => onRate(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-neutral-600">
              <Link href="/login" className="font-semibold text-secondary underline">
                Sign in
              </Link>{" "}
              to rate this recipe.
            </p>
          )}
        </section>

        {(recipe.tags?.length > 0 || recipe.cuisine) && (
          <div className="mb-8 flex flex-wrap gap-2 print:hidden">
            <span className="rounded-full bg-primary px-3 py-1 text-sm text-white">
              {recipe.cuisine}
            </span>
            {recipe.tags?.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-neutral-200 px-3 py-1 text-sm text-neutral-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="recipe-columns grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-neutral-200 p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-secondary pb-2">
              <h2 className="text-xl font-semibold text-primary">
                Ingredients
                {scaled && (
                  <span className="ml-2 text-sm font-normal text-neutral-500">
                    for {servings}
                  </span>
                )}
              </h2>
              {scaled && (
                <button
                  type="button"
                  className="no-print text-sm font-semibold text-secondary hover:underline"
                  onClick={() => setServings(originalServings)}
                >
                  Reset to {originalServings}
                </button>
              )}
            </div>
            <div className="no-print mb-3 flex flex-wrap items-center gap-3 text-sm">
              <button
                type="button"
                className="font-semibold text-secondary hover:underline"
                onClick={() => setSelected(allIndexes(ingredients.length))}
              >
                Select all
              </button>
              <button
                type="button"
                className="font-semibold text-neutral-600 hover:underline"
                onClick={() => setSelected(new Set())}
              >
                Clear
              </button>
              <button
                type="button"
                className="rounded-full bg-secondary px-4 py-1.5 font-semibold text-primary disabled:opacity-50"
                disabled={selectedCount === 0}
                onClick={addSelectedToGrocery}
              >
                Add selected to grocery list
              </button>
            </div>
            {groceryMessage && (
              <p className="no-print mb-3 text-sm text-neutral-700">
                {groceryMessage}{" "}
                <Link href="/grocery" className="font-semibold text-secondary underline">
                  View list
                </Link>
              </p>
            )}
            <ul className="space-y-2 text-neutral-800">
              {ingredients.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="no-print mt-1 h-4 w-4 accent-secondary"
                    checked={selected.has(i)}
                    onChange={() => toggleIngredient(i)}
                    aria-label={item}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-secondary pb-2">
              <h2 className="text-xl font-semibold text-primary">Directions</h2>
              {recipe.instructions.length > 0 && (
                <button
                  type="button"
                  className="no-print text-sm font-semibold text-secondary hover:underline"
                  onClick={() => setCookModeOpen(true)}
                  aria-haspopup="dialog"
                >
                  Cook mode
                </button>
              )}
            </div>
            <ol className="space-y-4">
              {recipe.instructions.map((step, i) => {
                const durations = extractStepDurations(step);
                return (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="pt-1 text-neutral-800">{step}</span>
                      {durations.length > 0 && (
                        <div className="mt-2">
                          <StepTimerButtons
                            durations={durations}
                            stepIndex={i}
                            timers={timers}
                            now={now}
                            onStart={(duration, stepIndex) =>
                              startTimer({
                                stepIndex,
                                durationSeconds: duration.seconds,
                                label: duration.label,
                              })
                            }
                            onCancel={cancelTimer}
                          />
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <RecipeNotes
          notes={notes}
          loading={notesLoading}
          error={notesError}
          signedIn={signedIn}
          adding={notesAdding}
          savingId={notesSavingId}
          onAdd={addNote}
          onUpdate={updateNote}
          onDelete={deleteNote}
        />

        {below}

        <p className="mt-10 hidden text-xs text-neutral-500 print:block">
          BiteBasket · {servings} serving{servings === 1 ? "" : "s"}
        </p>
      </div>

      {!cookModeOpen && timers.length > 0 && (
        <div className="no-print fixed inset-x-0 bottom-4 z-[300] px-4">
          <div className="mx-auto max-w-lg">
            <KitchenTimerStrip
              timers={timers}
              now={now}
              onCancel={cancelTimer}
            />
          </div>
        </div>
      )}

      {cookModeOpen && (
        <CookMode
          recipeName={recipe.name}
          steps={recipe.instructions}
          ingredients={ingredients}
          servings={servings}
          notes={notes}
          canAddNote={signedIn}
          noteSaving={notesAdding}
          onAddNote={addNote}
          timers={timers}
          now={now}
          onStartTimer={(duration, stepIndex) =>
            startTimer({
              stepIndex,
              durationSeconds: duration.seconds,
              label: duration.label,
            })
          }
          onCancelTimer={cancelTimer}
          onClose={() => setCookModeOpen(false)}
        />
      )}
    </article>
  );
};

function RecipeStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <span className="block text-sm font-semibold text-primary">{value}</span>
      <span className="text-xs uppercase tracking-wide text-neutral-500">{label}</span>
    </div>
  );
}
