import type { ChefRecipeList, PublicCook, Recipe } from "@/types";

const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${apiBase}${path}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchRecipe(id: string): Promise<Recipe | null> {
  return fetchJson<Recipe>(`/recipes/${id}`);
}

export async function fetchRecipeMetadataTitle(id: string): Promise<string> {
  const recipe = await fetchRecipe(id);
  return recipe?.name ?? "Recipe not found";
}

export async function fetchChef(id: string): Promise<PublicCook | null> {
  return fetchJson<PublicCook>(`/chefs/${id}`);
}

export async function fetchChefRecipes(
  id: string,
  page = 1,
): Promise<ChefRecipeList | null> {
  return fetchJson<ChefRecipeList>(`/chefs/${id}/recipes?page=${page}&limit=12`);
}

export async function fetchChefBookmarks(
  id: string,
  page = 1,
): Promise<ChefRecipeList | null> {
  return fetchJson<ChefRecipeList>(`/chefs/${id}/bookmarks?page=${page}&limit=12`);
}