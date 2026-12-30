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
} from "../controllers/recipeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllRecipes);
router.get("/facets", getRecipeFacets);
router.get("/user/me", protect, getMyRecipes);
router.get("/:id", getRecipeById);
router.post("/", protect, createRecipe);
router.put("/:id", protect, updateRecipe);
router.delete("/:id", protect, deleteRecipe);
router.put("/:id/bookmark", protect, bookmarkRecipe);

export default router;
