import { body, param, query } from "express-validator";

const SORT_VALUES = ["newest", "relevant", "rating", "quick"];

export const recipeListValidators = [
  query("page").optional().isInt({ min: 1, max: 500 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 48 }).toInt(),
  query("sort").optional().isIn(SORT_VALUES),
  query("search").optional().isString().trim().isLength({ max: 120 }),
  query("cuisine").optional().isString().trim().isLength({ max: 80 }),
  query("difficulty").optional().isIn(["Easy", "Medium", "Hard", ""]),
  query("mealType").optional().isString().trim().isLength({ max: 80 }),
  query("maxTime").optional().isInt({ min: 1, max: 600 }).toInt(),
];

const recipeBodyValidators = [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("cuisine").trim().isLength({ min: 2, max: 80 }),
  body("difficulty").isIn(["Easy", "Medium", "Hard"]),
  body("prepTimeMinutes").isInt({ min: 0, max: 600 }),
  body("cookTimeMinutes").isInt({ min: 0, max: 600 }),
  body("servings").isInt({ min: 1, max: 50 }),
  body("ingredients").isArray({ min: 1, max: 80 }),
  body("ingredients.*").trim().isLength({ min: 1, max: 200 }),
  body("instructions").isArray({ min: 1, max: 50 }),
  body("instructions.*").trim().isLength({ min: 1, max: 2000 }),
  body("tags").optional().isArray({ max: 30 }),
  body("tags.*").optional().trim().isLength({ min: 1, max: 40 }),
  body("mealType").optional().isArray({ max: 10 }),
  body("mealType.*").optional().trim().isLength({ min: 1, max: 40 }),
  body("caloriesPerServing")
    .optional({ values: "null" })
    .isInt({ min: 0, max: 5000 }),
  body("image").optional().isString().isLength({ max: 200_000 }),
];

export const recipeCreateValidators = [...recipeBodyValidators];

const allowedRecipeFields = new Set([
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
]);

export const recipeUpdateValidators = [
  body("name").optional().trim().isLength({ min: 2, max: 120 }),
  body("cuisine").optional().trim().isLength({ min: 2, max: 80 }),
  body("difficulty").optional().isIn(["Easy", "Medium", "Hard"]),
  body("prepTimeMinutes").optional().isInt({ min: 0, max: 600 }),
  body("cookTimeMinutes").optional().isInt({ min: 0, max: 600 }),
  body("servings").optional().isInt({ min: 1, max: 50 }),
  body("ingredients").optional().isArray({ min: 1, max: 80 }),
  body("ingredients.*").optional().trim().isLength({ min: 1, max: 200 }),
  body("instructions").optional().isArray({ min: 1, max: 50 }),
  body("instructions.*").optional().trim().isLength({ min: 1, max: 2000 }),
  body("tags").optional().isArray({ max: 30 }),
  body("tags.*").optional().trim().isLength({ min: 1, max: 40 }),
  body("mealType").optional().isArray({ max: 10 }),
  body("mealType.*").optional().trim().isLength({ min: 1, max: 40 }),
  body("caloriesPerServing")
    .optional({ values: "null" })
    .isInt({ min: 0, max: 5000 }),
  body("image").optional().isString().isLength({ max: 200_000 }),
  body().custom((_value, { req }) => {
    const extra = Object.keys(req.body).filter((key) => !allowedRecipeFields.has(key));
    if (extra.length > 0) {
      throw new Error(`Unknown fields: ${extra.join(", ")}`);
    }
    if (Object.keys(req.body).length === 0) {
      throw new Error("No fields to update");
    }
    return true;
  }),
];

export const recipeIdValidators = [
  param("id").isMongoId().withMessage("Invalid recipe id"),
];

export const recipeRateValidators = [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1–5"),
];