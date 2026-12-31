// server/routes/recipeRoutes.js
import express from "express";
import {
  getAllRecipes,
  getRecipeFacets,
  getMyRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  bookmarkRecipe,
  rateRecipe,
} from "../controllers/recipeController.js";
import {
  listComments,
  createComment,
  deleteComment,
} from "../controllers/commentController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { writeRateLimiter } from "../middleware/rateLimit.js";
import {
  recipeCreateValidators,
  recipeIdValidators,
  recipeListValidators,
  recipeUpdateValidators,
  recipeRateValidators,
} from "../validators/recipeValidators.js";
import {
  commentBodyValidators,
  commentIdValidators,
} from "../validators/commentValidators.js";

const router = express.Router();

router.get("/", recipeListValidators, validateRequest, getAllRecipes);
router.get("/facets", getRecipeFacets);
router.get("/user/me", protect, getMyRecipes);
router.get(
  "/:id",
  optionalProtect,
  recipeIdValidators,
  validateRequest,
  getRecipeById,
);
router.post(
  "/",
  protect,
  writeRateLimiter,
  recipeCreateValidators,
  validateRequest,
  createRecipe,
);
router.put(
  "/:id",
  protect,
  writeRateLimiter,
  recipeIdValidators,
  recipeUpdateValidators,
  validateRequest,
  updateRecipe,
);
router.delete(
  "/:id",
  protect,
  writeRateLimiter,
  recipeIdValidators,
  validateRequest,
  deleteRecipe,
);
router.put(
  "/:id/bookmark",
  protect,
  recipeIdValidators,
  validateRequest,
  bookmarkRecipe,
);
router.put(
  "/:id/rate",
  protect,
  writeRateLimiter,
  recipeIdValidators,
  recipeRateValidators,
  validateRequest,
  rateRecipe,
);
router.get(
  "/:id/comments",
  recipeIdValidators,
  validateRequest,
  listComments,
);
router.post(
  "/:id/comments",
  protect,
  writeRateLimiter,
  recipeIdValidators,
  commentBodyValidators,
  validateRequest,
  createComment,
);
router.delete(
  "/:id/comments/:commentId",
  protect,
  writeRateLimiter,
  recipeIdValidators,
  commentIdValidators,
  validateRequest,
  deleteComment,
);

export default router;