import type { Metadata } from "next";
import { fetchRecipe } from "@/lib/api-server";
import { RecipeDetailClient } from "@/components/pages/RecipeDetailClient";
import { recipeImageUrl } from "@/utils/recipeImage";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const recipe = await fetchRecipe(id);

  if (!recipe) {
    return { title: "Recipe not found" };
  }

  const description = `${recipe.cuisine} · ${recipe.difficulty} · ${recipe.prepTimeMinutes + recipe.cookTimeMinutes} min`;
  const image = recipeImageUrl(recipe.image);

  return {
    title: recipe.name,
    description,
    openGraph: {
      title: recipe.name,
      description,
      type: "article",
      siteName: "BiteBasket",
      url: `/recipes/${id}`,
      images: [{ url: image, alt: recipe.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: recipe.name,
      description,
      images: [image],
    },
  };
}

export default async function RecipeDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <RecipeDetailClient id={id} />;
}