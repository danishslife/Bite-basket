const PLACEHOLDER =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80";

export type RecipeImageVariant = "card" | "hero" | "preview" | "avatar";

const TRANSFORMS: Record<RecipeImageVariant, string> = {
  card: "c_fill,g_auto,w_800,h_600/f_auto/q_auto",
  hero: "c_fill,g_auto,w_1600,h_900/f_auto/q_auto",
  preview: "c_limit,w_900/f_auto/q_auto",
  avatar: "c_fill,g_auto,w_192,h_192/f_auto/q_auto",
};

function optimizeCloudinaryUrl(url: string, variant: RecipeImageVariant): string {
  const match = url.match(
    /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/,
  );
  if (!match) return url;

  const rest = match[2];
  if (/(?:^|\/)f_auto(?:\/|,|$)/.test(rest)) return url;

  return `${match[1]}${TRANSFORMS[variant]}/${rest}`;
}

export function recipeImageUrl(
  image?: string,
  variant: RecipeImageVariant = "card",
): string {
  const src = image?.trim();
  if (!src) return PLACEHOLDER;
  return optimizeCloudinaryUrl(src, variant);
}
