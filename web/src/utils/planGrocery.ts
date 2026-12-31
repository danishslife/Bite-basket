import { scaleIngredientList } from "@/utils/scaleIngredients";
import type { MealPlanSlot } from "@/utils/mealPlan";

export function groceryEntriesFromPlan(slots: MealPlanSlot[]) {
  const grouped = new Map<
    string,
    { recipeId: string; name: string; ingredients: string[]; servings: number; count: number }
  >();

  for (const slot of slots) {
    const meal = slot.meal;
    if (!meal) continue;
    const existing = grouped.get(meal.recipeId);
    if (existing) {
      existing.count += 1;
    } else {
      grouped.set(meal.recipeId, {
        recipeId: meal.recipeId,
        name: meal.name,
        ingredients: meal.ingredients,
        servings: meal.servings,
        count: 1,
      });
    }
  }

  const entries: { text: string; recipeId: string; recipeName: string }[] = [];
  for (const group of grouped.values()) {
    const lines = scaleIngredientList(
      group.ingredients,
      group.servings,
      group.servings * group.count,
    );
    const recipeName =
      group.count > 1 ? `${group.name} × ${group.count}` : group.name;
    for (const text of lines) {
      const trimmed = text.trim();
      if (!trimmed) continue;
      entries.push({
        text: trimmed,
        recipeId: group.recipeId,
        recipeName,
      });
    }
  }
  return entries;
}
