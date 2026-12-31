"use client";

import { RecipeForm } from "@/components/RecipeForm";

export function EditRecipePage({ recipeId }: { recipeId: string }) {
  return <RecipeForm mode="edit" recipeId={recipeId} />;
}