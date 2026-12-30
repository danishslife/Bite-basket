import type { Recipe } from "../types";
import { recipeImageUrl } from "../utils/recipeImage";

interface RecipeDetailLayoutProps {
  recipe: Recipe;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
  bookmarkLoading?: boolean;
  ownerActions?: React.ReactNode;
}

export const RecipeDetailLayout = ({
  recipe,
  bookmarked,
  onToggleBookmark,
  bookmarkLoading,
  ownerActions,
}: RecipeDetailLayoutProps) => {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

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
            {recipe.rating > 0 && (
              <RecipeStat label="Rating" value={`★ ${recipe.rating.toFixed(1)}`} />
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