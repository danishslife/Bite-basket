"use client";

import Link from "next/link";
import Image from "next/image";
import type { Recipe } from "@/types";
import { recipeImageUrl } from "@/utils/recipeImage";

interface RecipeDetailLayoutProps {
  recipe: Recipe;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
  bookmarkLoading?: boolean;
  ownerActions?: React.ReactNode;
  onRate?: (stars: number) => void;
  rateLoading?: boolean;
}

export const RecipeDetailLayout = ({
  recipe,
  bookmarked,
  onToggleBookmark,
  bookmarkLoading,
  ownerActions,
  onRate,
  rateLoading,
}: RecipeDetailLayoutProps) => {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const ratingCount = recipe.ratingCount ?? 0;
  const showAverage = recipe.rating > 0;
  const imgSrc = recipeImageUrl(recipe.image);

  return (
    <article>
      <header className="relative min-h-[280px] overflow-hidden md:min-h-[380px]">
        <Image
          src={imgSrc}
          alt=""
          fill
          className="object-cover"
          priority
          unoptimized={imgSrc.startsWith("http")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
        <div className="relative mx-auto flex min-h-[280px] max-w-[1300px] flex-col justify-end px-5 pb-10 md:min-h-[380px]">
          {recipe.mealType?.length > 0 && (
            <p className="mb-2 text-sm uppercase tracking-wide text-secondary">
              {recipe.mealType.slice(0, 2).join(" · ")}
            </p>
          )}
          <h1 className="text-3xl font-bold text-white md:text-5xl">{recipe.name}</h1>
          <p className="mt-2 text-white/90">
            By{" "}
            <span className="font-semibold text-secondary">
              {recipe.postedBy?.name ?? "Community chef"}
            </span>
          </p>
        </div>
      </header>

      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1300px] flex-col gap-4 px-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-4 md:gap-6">
            <RecipeStat label="Total" value={`${totalTime} min`} />
            <RecipeStat label="Prep" value={`${recipe.prepTimeMinutes} min`} />
            <RecipeStat label="Cook" value={`${recipe.cookTimeMinutes} min`} />
            <RecipeStat label="Servings" value={String(recipe.servings)} />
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

          <div className="flex flex-wrap gap-3">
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
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1300px] px-5 py-10">
        <section className="mb-8 rounded-2xl bg-[#faf4f5] p-6" aria-label="Recipe rating">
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
          <div className="mb-8 flex flex-wrap gap-2">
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

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-neutral-200 p-6">
            <h2 className="mb-4 border-b-2 border-secondary pb-2 text-xl font-semibold text-primary">
              Ingredients
            </h2>
            <ul className="list-inside list-disc space-y-2 text-neutral-800">
              {recipe.ingredients.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 p-6">
            <h2 className="mb-4 border-b-2 border-secondary pb-2 text-xl font-semibold text-primary">
              Directions
            </h2>
            <ol className="space-y-4">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
                    {i + 1}
                  </span>
                  <span className="pt-1 text-neutral-800">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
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