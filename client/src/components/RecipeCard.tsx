import { Link } from "react-router-dom";
import type { Recipe } from "../types";
import { recipeImageUrl } from "../utils/recipeImage";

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
  className = "menu_item",
  style,
}: RecipeCardProps) => {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <li className={className} style={{ position: "relative", ...style }}>
      {showBookmark && onBookmarkClick && (
        <button
          type="button"
          className="recipe_card_bookmark"
          aria-label={bookmarked ? "Remove bookmark" : "Save recipe"}
          onClick={(e) => onBookmarkClick(e, recipe._id)}
        >
          {bookmarked ? "★" : "☆"}
        </button>
      )}

      {ownerActions && (
        <div className="recipe_card_owner_actions">
          <button
            type="button"
            className="recipe_card_action recipe_card_action--edit"
            onClick={ownerActions.onEdit}
          >
            Edit
          </button>
          <button
            type="button"
            className="recipe_card_action recipe_card_action--delete"
            onClick={ownerActions.onDelete}
          >
            Delete
          </button>
        </div>
      )}

      <Link to={`/recipes/${recipe._id}`} className="recipe_card_link">
        <img
          className="menu_image"
          src={recipeImageUrl(recipe.image)}
          alt={recipe.name}
          loading="lazy"
        />
        <p className="name" title={recipe.name}>
          {recipe.name}
        </p>
        <div className="recipe_content">
          <p className="cuisine">{recipe.cuisine} Cuisine</p>
          <div className="recipe_meta">
            <span className="time">⏱ {totalTime} min</span>
            <span className="difficulty">{recipe.difficulty}</span>
          </div>
        </div>
      </Link>
    </li>
  );
};