import { Link } from "react-router-dom";
import type { Recipe } from "../types";
import { recipeImageUrl } from "../utils/recipeImage";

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

  return (
    <article className="recipe_page">
      <header className="recipe_hero">
        <img
          className="recipe_hero_image"
          src={recipeImageUrl(recipe.image)}
          alt=""
        />
        <div className="recipe_hero_overlay">
          <div className="section_content recipe_hero_inner">
            {recipe.mealType?.length > 0 && (
              <p className="recipe_hero_kicker">
                {recipe.mealType.slice(0, 2).join(" · ")}
              </p>
            )}
            <h1 className="recipe_hero_title">{recipe.name}</h1>
            <p className="recipe_hero_author">
              By{" "}
              <span className="recipe_hero_author_name">
                {recipe.postedBy?.name ?? "Community chef"}
              </span>
            </p>
          </div>
        </div>
      </header>

      <div className="recipe_toolbar_wrap">
        <div className="section_content recipe_toolbar">
          <div className="recipe_stats">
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

          <div className="recipe_toolbar_actions">
            {ownerActions}
            {onToggleBookmark && (
              <button
                type="button"
                className={`recipe_save_btn ${bookmarked ? "recipe_save_btn--saved" : ""}`}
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

      <div className="section_content recipe_body">
        <section className="recipe_rating_block" aria-label="Recipe rating">
          {showAverage ? (
            <p className="recipe_rating_summary">
              <span className="recipe_rating_score" aria-hidden="true">
                ★
              </span>{" "}
              <strong>{recipe.rating.toFixed(1)}</strong>
              {ratingCount > 0 && (
                <span className="recipe_rating_count">
                  {" "}
                  · {ratingCount} {ratingCount === 1 ? "rating" : "ratings"}
                </span>
              )}
            </p>
          ) : (
            <p className="recipe_rating_summary recipe_rating_summary--empty">
              No ratings yet — be the first.
            </p>
          )}
          {onRate ? (
            <div className="recipe_rating_stars">
              <span className="recipe_rating_label">Your rating</span>
              <div
                className="recipe_rating_buttons"
                role="group"
                aria-label="Rate 1 to 5 stars"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`recipe_rating_star${
                      (recipe.userRating ?? 0) >= star ? " is-active" : ""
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
            <p className="recipe_rating_signin">
              <Link to="/login" className="recipe_rating_signin_link">
                Sign in
              </Link>{" "}
              to rate this recipe.
            </p>
          )}
        </section>

        {(recipe.tags?.length > 0 || recipe.cuisine) && (
          <div className="recipe_tags">
            <span className="recipe_tag recipe_tag--cuisine">{recipe.cuisine}</span>
            {recipe.tags?.map((tag) => (
              <span key={tag} className="recipe_tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="recipe_detail_sections recipe_detail_sections--page">
          <section className="detail_section recipe_ingredients_panel">
            <h2 className="detail_section_title">Ingredients</h2>
            <ul className="ingredients_list recipe_ingredients_list">
              {recipe.ingredients.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="detail_section recipe_instructions_panel">
            <h2 className="detail_section_title">Directions</h2>
            <ol className="instructions_list recipe_instructions_list">
              {recipe.instructions.map((step, i) => (
                <li key={i}>
                  <span className="recipe_step_number">{i + 1}</span>
                  <span className="recipe_step_text">{step}</span>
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
    <div className="recipe_stat">
      <span className="recipe_stat_value">{value}</span>
      <span className="recipe_stat_label">{label}</span>
    </div>
  );
}