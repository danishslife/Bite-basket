const PLACEHOLDER =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80";

export function recipeImageUrl(image?: string): string {
  return image?.trim() ? image.trim() : PLACEHOLDER;
}