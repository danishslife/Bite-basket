"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { RecipeDetailLayout } from "@/components/RecipeDetailLayout";
import { RecipeComments } from "@/components/RecipeComments";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { isRecipeBookmarked } from "@/utils/bookmarks";
import type { Recipe } from "@/types";

export function RecipeDetailClient({ id }: { id: string }) {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [rateLoading, setRateLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const bookmarked = isRecipeBookmarked(user?.bookmarks, id);

  useEffect(() => {
    const fetchRecipe = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get<Recipe>(`/recipes/${id}`);
        setRecipe(data);
      } catch {
        setError("Recipe not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  const handleToggleBookmark = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    setBookmarkLoading(true);
    try {
      await api.put(`/recipes/${id}/bookmark`);
      await refreshUser();
    } catch {
      setError("Could not update bookmark. Try again.");
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleRate = async (stars: number) => {
    if (!user) {
      router.push("/login");
      return;
    }

    setRateLoading(true);
    try {
      const { data } = await api.put<{
        rating: number;
        ratingCount: number;
        userRating: number;
      }>(`/recipes/${id}/rate`, { rating: stars });
      setRecipe((prev) =>
        prev
          ? {
              ...prev,
              rating: data.rating,
              ratingCount: data.ratingCount,
              userRating: data.userRating,
            }
          : prev,
      );
    } catch {
      setError("Could not save your rating. Try again.");
    } finally {
      setRateLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!recipe) return;

    setDeleting(true);
    try {
      await api.delete(`/recipes/${id}`);
      router.replace("/profile");
    } catch {
      setError("Failed to delete recipe.");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const isOwner = user && recipe && recipe.postedBy._id === user._id;

  const outlineBtn =
    "inline-flex rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5";

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-600">Loading recipe...</div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="mx-auto max-w-lg py-20 px-5 text-center">
        <h1 className="text-2xl font-bold text-primary">Recipe not found</h1>
        <p className="mt-3 text-neutral-600">
          {error ?? "This recipe may have been removed."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-secondary px-6 py-3 font-semibold text-primary"
        >
          Browse all recipes
        </Link>
      </div>
    );
  }

  return (
    <div>
      <ConfirmDialog
        open={showDeleteConfirm}
        title="Delete recipe?"
        message={`"${recipe.name}" will be removed permanently.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setShowDeleteConfirm(false)}
      />
      <RecipeDetailLayout
        recipe={recipe}
        bookmarked={bookmarked}
        onToggleBookmark={handleToggleBookmark}
        bookmarkLoading={bookmarkLoading}
        onRate={user ? handleRate : undefined}
        rateLoading={rateLoading}
        ownerActions={
          isOwner ? (
            <>
              <Link href={`/recipes/${recipe._id}/edit`} className={outlineBtn}>
                Edit
              </Link>
              <button
                type="button"
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </>
          ) : undefined
        }
        below={
          <RecipeComments
            recipeId={recipe._id}
            recipeOwnerId={recipe.postedBy._id}
          />
        }
      />
    </div>
  );
}