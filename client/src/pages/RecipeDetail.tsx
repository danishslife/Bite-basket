import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { RecipeDetailLayout } from "../components/RecipeDetailLayout";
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

  const handleDelete = async () => {
    if (!id || !recipe) return;
    const confirmed = window.confirm(
      `Delete "${recipe.name}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await api.delete(`/recipes/${id}`);
      navigate("/profile", { replace: true });
    } catch {
      setError("Failed to delete recipe.");
      setDeleting(false);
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
      <RecipeDetailLayout
        recipe={recipe}
        bookmarked={bookmarked}
        onToggleBookmark={handleToggleBookmark}
        bookmarkLoading={bookmarkLoading}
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
                onClick={handleDelete}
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