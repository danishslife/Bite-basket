import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { RecipeDetailLayout } from "../components/RecipeDetailLayout";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { isRecipeBookmarked } from "../utils/bookmarks";
import type { Recipe } from "../types";

export const RecipeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [rateLoading, setRateLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const bookmarked = !!id && isRecipeBookmarked(user?.bookmarks, id);

  useEffect(() => {
    if (!id) return;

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
      navigate("/login");
      return;
    }
    if (!id) return;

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
      navigate("/login");
      return;
    }
    if (!id) return;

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
    if (!id || !recipe) return;

    setDeleting(true);
    try {
      await api.delete(`/recipes/${id}`);
      navigate("/profile", { replace: true });
    } catch {
      setError("Failed to delete recipe.");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const isOwner = user && recipe && recipe.postedBy._id === user._id;

  if (loading) {
    return (
      <div className="recipe_detail_page_wrap">
        <p className="recipe_page_message">Loading recipe...</p>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="recipe_detail_page_wrap">
        <div className="recipe_not_found">
          <h1>Recipe not found</h1>
          <p>{error ?? "This recipe may have been removed."}</p>
          <Link to="/" className="recipe_primary_link">
            Browse all recipes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="recipe_detail_page_wrap">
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
              <Link
                to={`/recipes/${recipe._id}/edit`}
                className="recipe_outline_btn"
              >
                Edit
              </Link>
              <button
                type="button"
                className="recipe_danger_btn"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </>
          ) : undefined
        }
      />
    </div>
  );
};