"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { RecipeCard } from "@/components/RecipeCard";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { Recipe } from "@/types";

const sectionTitle =
  "text-center py-[60px] pb-[100px] uppercase text-2xl font-semibold text-primary after:content-[''] after:w-20 after:h-[5px] after:block after:mx-auto after:mt-2.5 after:bg-secondary after:rounded-lg";

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [bookmarkedRecipes, setBookmarkedRecipes] = useState<Recipe[]>(
    user?.bookmarks ?? [],
  );
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [postedRecipes, setPostedRecipes] = useState<Recipe[]>([]);
  const [postedLoading, setPostedLoading] = useState(true);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [bookmarkError, setBookmarkError] = useState<string | null>(null);
  const [recipeToDelete, setRecipeToDelete] = useState<Recipe | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (user?.bookmarks) {
      setBookmarkedRecipes(user.bookmarks);
    }
  }, [user?.bookmarks]);

  useEffect(() => {
    const fetchPostedRecipes = async () => {
      if (!user?._id) return;
      try {
        const { data } = await api.get<Recipe[]>("/recipes/user/me");
        setPostedRecipes(data);
      } catch (err) {
        console.error(err);
      } finally {
        setPostedLoading(false);
      }
    };
    fetchPostedRecipes();
  }, [user?._id]);

  if (!user) return null;

  const toggleBookmark = async (e: React.MouseEvent, recipeId: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setBookmarkError(null);
      setRemovingIds((prev) => new Set(prev).add(recipeId));
      await api.put(`/recipes/${recipeId}/bookmark`);
      await refreshUser();
      setTimeout(() => {
        setBookmarkedRecipes((prev) => prev.filter((r) => r._id !== recipeId));
        setRemovingIds((prev) => {
          const next = new Set(prev);
          next.delete(recipeId);
          return next;
        });
      }, 400);
    } catch {
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(recipeId);
        return next;
      });
      setBookmarkError("Could not update saved recipes. Please try again.");
    }
  };

  const requestDeleteRecipe = (e: React.MouseEvent, recipe: Recipe) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteError(null);
    setRecipeToDelete(recipe);
  };

  const confirmDeleteRecipe = async () => {
    if (!recipeToDelete) return;

    setDeleteLoading(true);
    setDeleteError(null);
    try {
      await api.delete(`/recipes/${recipeToDelete._id}`);
      setPostedRecipes((prev) =>
        prev.filter((r) => r._id !== recipeToDelete._id),
      );
      await refreshUser();
      setRecipeToDelete(null);
    } catch {
      setDeleteError("Could not delete recipe. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEditRecipe = (e: React.MouseEvent, recipeId: string) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/recipes/${recipeId}/edit`);
  };

  return (
    <>
      <section className="bg-primary py-12 text-white">
        <div className="mx-auto flex max-w-[1300px] flex-col items-center gap-6 px-5 sm:flex-row">
          <div
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-secondary text-3xl font-bold text-primary"
            aria-hidden="true"
          >
            <span>{user.name.charAt(0).toUpperCase()}</span>
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-white/80">{user.email}</p>
            <div className="mt-4 flex justify-center gap-8 sm:justify-start">
              <div>
                <p className="text-2xl font-bold text-secondary">
                  {bookmarkedRecipes.length}
                </p>
                <p className="text-sm text-white/70">Saved</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-secondary">
                  {postedRecipes.length}
                </p>
                <p className="text-sm text-white/70">Posted</p>
              </div>
            </div>
            <button
              type="button"
              className="mt-6 rounded-full bg-secondary px-6 py-3 font-semibold text-primary hover:brightness-110"
              onClick={() => router.push("/create-recipe")}
            >
              Post a Recipe
            </button>
          </div>
        </div>
      </section>

      {(deleteError || bookmarkError) && (
        <p className="mx-auto max-w-[1300px] px-5 py-4 text-center text-red-600">
          {deleteError ?? bookmarkError}
        </p>
      )}

      <ConfirmDialog
        open={!!recipeToDelete}
        title="Delete recipe?"
        message={
          recipeToDelete
            ? `"${recipeToDelete.name}" will be removed permanently.`
            : ""
        }
        confirmLabel="Delete"
        danger
        loading={deleteLoading}
        onConfirm={confirmDeleteRecipe}
        onCancel={() => !deleteLoading && setRecipeToDelete(null)}
      />

      <section className="pb-10">
        <h2 className={sectionTitle}>My Recipes</h2>
        <div className="mx-auto max-w-[1300px] px-5">
          {postedLoading ? (
            <p className="text-center text-neutral-600">Loading your recipes...</p>
          ) : postedRecipes.length === 0 ? (
            <div className="py-16 text-center">
              <div className="text-5xl" aria-hidden="true">
                👨‍🍳
              </div>
              <p className="mt-4 text-xl font-semibold text-primary">
                No recipes posted yet
              </p>
              <p className="mt-2 text-neutral-600">
                Share your first recipe with the community
              </p>
              <button
                type="button"
                className="mt-6 rounded-full bg-secondary px-6 py-3 font-semibold text-primary"
                onClick={() => router.push("/create-recipe")}
              >
                Post Your First Recipe
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {postedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  showBookmark={false}
                  ownerActions={{
                    onEdit: (e) => handleEditRecipe(e, recipe._id),
                    onDelete: (e) => requestDeleteRecipe(e, recipe),
                  }}
                />
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="pb-16">
        <h2 className={sectionTitle}>Saved Recipes</h2>
        <div className="mx-auto max-w-[1300px] px-5">
          {bookmarkedRecipes.length === 0 ? (
            <div className="py-16 text-center">
              <div className="text-5xl" aria-hidden="true">
                🔖
              </div>
              <p className="mt-4 text-xl font-semibold text-primary">
                No saved recipes yet
              </p>
              <p className="mt-2 text-neutral-600">
                Browse recipes and save your favorites
              </p>
              <button
                type="button"
                className="mt-6 rounded-full bg-secondary px-6 py-3 font-semibold text-primary"
                onClick={() => router.push("/")}
              >
                Explore Recipes
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {bookmarkedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  bookmarked
                  onBookmarkClick={toggleBookmark}
                  style={{
                    opacity: removingIds.has(recipe._id) ? 0 : 1,
                    transform: removingIds.has(recipe._id)
                      ? "scale(0.95)"
                      : "scale(1)",
                    transition: "opacity 0.4s ease, transform 0.4s ease",
                  }}
                />
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}