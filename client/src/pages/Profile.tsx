import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { RecipeCard } from "../components/RecipeCard";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { Recipe } from "../types";

export const Profile = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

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
    } catch (err) {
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
    navigate(`/recipes/${recipeId}/edit`);
  };

  return (
    <>
      <section className="profile_header">
        <div className="section_content profile_header_inner">
          <div className="profile_avatar" aria-hidden="true">
            <span>{user.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <h2 className="profile_name">{user.name}</h2>
            <p className="profile_email">{user.email}</p>
            <div className="profile_stats">
              <div>
                <p className="profile_stat_value">{bookmarkedRecipes.length}</p>
                <p className="profile_stat_label">Saved</p>
              </div>
              <div>
                <p className="profile_stat_value">{postedRecipes.length}</p>
                <p className="profile_stat_label">Posted</p>
              </div>
            </div>
            <button
              type="button"
              className="profile_cta"
              onClick={() => navigate("/create-recipe")}
            >
              Post a Recipe
            </button>
          </div>
        </div>
      </section>

      {(deleteError || bookmarkError) && (
        <p className="section_content recipe_page_message--error profile_banner_error">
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

      <section className="menu_section" style={{ paddingBottom: "40px" }}>
        <h2 className="section_title">My Recipes</h2>
        <div className="section_content">
          {postedLoading ? (
            <p className="recipe_page_message recipe_page_message--inline">
              Loading your recipes...
            </p>
          ) : postedRecipes.length === 0 ? (
            <div className="recipe_empty_state">
              <div className="recipe_empty_icon" aria-hidden="true">
                👨‍🍳
              </div>
              <p className="recipe_empty_title">No recipes posted yet</p>
              <p className="recipe_empty_text">
                Share your first recipe with the community
              </p>
              <button
                type="button"
                className="recipe_primary_link recipe_primary_link--button"
                onClick={() => navigate("/create-recipe")}
              >
                Post Your First Recipe
              </button>
            </div>
          ) : (
            <ul className="menu_list">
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

      <section className="menu_section" style={{ paddingBottom: "60px" }}>
        <h2 className="section_title">Saved Recipes</h2>
        <div className="section_content">
          {bookmarkedRecipes.length === 0 ? (
            <div className="recipe_empty_state">
              <div className="recipe_empty_icon" aria-hidden="true">
                🔖
              </div>
              <p className="recipe_empty_title">No saved recipes yet</p>
              <p className="recipe_empty_text">
                Browse recipes and save your favorites
              </p>
              <button
                type="button"
                className="recipe_primary_link recipe_primary_link--button"
                onClick={() => navigate("/")}
              >
                Explore Recipes
              </button>
            </div>
          ) : (
            <ul className="menu_list">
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
};