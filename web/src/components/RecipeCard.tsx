"use client";

import Link from "next/link";
import Image from "next/image";
import type { Recipe } from "@/types";
import { recipeImageUrl } from "@/utils/recipeImage";

interface RecipeCardProps {
  recipe: Recipe;
  bookmarked?: boolean;
  onBookmarkClick?: (e: React.MouseEvent, recipeId: string) => void;
  showBookmark?: boolean;
  ownerActions?: {
    onEdit: (e: React.MouseEvent) => void;
    onDelete: (e: React.MouseEvent) => void;
  };
  className?: string;
  style?: React.CSSProperties;
}

export const RecipeCard = ({
  recipe,
  bookmarked = false,
  onBookmarkClick,
  showBookmark = true,
  ownerActions,
  className = "",
  style,
}: RecipeCardProps) => {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const imgSrc = recipeImageUrl(recipe.image);

  return (
    <li
      className={`relative list-none overflow-hidden rounded-2xl bg-[#faf4f5] shadow-sm transition hover:-translate-y-1 hover:shadow-md ${className}`}
      style={style}
    >
      {showBookmark && onBookmarkClick && (
        <button
          type="button"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg text-secondary shadow"
          aria-label={bookmarked ? "Remove bookmark" : "Save recipe"}
          onClick={(e) => onBookmarkClick(e, recipe._id)}
        >
          {bookmarked ? "★" : "☆"}
        </button>
      )}

      {ownerActions && (
        <div className="absolute left-3 top-3 z-10 flex gap-2">
          <button
            type="button"
            className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow"
            onClick={ownerActions.onEdit}
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow"
            onClick={ownerActions.onDelete}
          >
            Delete
          </button>
        </div>
      )}

      <Link href={`/recipes/${recipe._id}`} className="block text-inherit no-underline">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <Image
            src={imgSrc}
            alt={recipe.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized={imgSrc.startsWith("http")}
          />
        </div>
        <p className="truncate px-4 pt-4 text-lg font-semibold text-primary" title={recipe.name}>
          {recipe.name}
        </p>
        <div className="px-4 pb-4 pt-2">
          <p className="text-sm text-neutral-600">{recipe.cuisine} Cuisine</p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-neutral-700">
            <span>⏱ {totalTime} min</span>
            <span>{recipe.difficulty}</span>
          </div>
        </div>
      </Link>
    </li>
  );
};