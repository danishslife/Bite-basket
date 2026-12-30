import { useParams } from "react-router-dom";
import { RecipeForm } from "../components/RecipeForm";

export const EditRecipe = () => {
  const { id } = useParams<{ id: string }>();

  if (!id) return null;

  return <RecipeForm mode="edit" recipeId={id} />;
};