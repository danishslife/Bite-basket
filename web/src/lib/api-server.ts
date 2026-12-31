import type { Recipe } from "@/types";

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