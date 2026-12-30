import type { Recipe } from "../types";

export function isRecipeBookmarked(
  bookmarks: Recipe[] | undefined,
  recipeId: string,
): boolean {
  if (!bookmarks?.length) return false;
  return bookmarks.some((b) => {
    const id = typeof b === "object" && b !== null && "_id" in b ? b._id : String(b);
    return id === recipeId;
  });
}

export function bookmarkIdSet(bookmarks: Recipe[] | undefined): Set<string> {
  if (!bookmarks) return new Set();
  return new Set(
    bookmarks.map((b) =>
      typeof b === "object" && b !== null && "_id" in b ? b._id : String(b),
    ),
  );
}