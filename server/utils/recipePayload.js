const RECIPE_WRITABLE_FIELDS = [
  "name",
  "ingredients",
  "instructions",
  "prepTimeMinutes",
  "cookTimeMinutes",
  "servings",
  "difficulty",
  "cuisine",
  "caloriesPerServing",
  "tags",
  "mealType",
  "image",
];

const MAX_IMAGE_URL = 2048;
const MAX_BASE64_IMAGE = 150_000;

export const normalizeImage = (image) => {
  if (image === undefined || image === null) return undefined;
  if (typeof image !== "string") return "";

  const trimmed = image.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("data:image/")) {
    if (trimmed.length > MAX_BASE64_IMAGE) {
      throw new Error(
        "Image is too large. Use an image URL (https://…) instead of a large embedded file.",
      );
    }
    return trimmed;
  }

  if (trimmed.length > MAX_IMAGE_URL) {
    throw new Error("Image URL is too long");
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error("Image must be a valid http(s) URL or empty");
  }

  return trimmed;
};

export const pickRecipeCreateBody = (body) => {
  const payload = {};

  RECIPE_WRITABLE_FIELDS.forEach((key) => {
    if (body[key] !== undefined) payload[key] = body[key];
  });

  if (payload.image !== undefined) {
    payload.image = normalizeImage(payload.image);
  }

  return payload;
};

export const pickRecipeUpdateBody = (body) => {
  const payload = pickRecipeCreateBody(body);
  return payload;
};