import express from "express";
import {
  getChef,
  getChefRecipes,
  getChefBookmarks,
} from "../controllers/chefController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { chefIdValidators, chefListValidators } from "../validators/chefValidators.js";

const router = express.Router();

router.get("/:id", chefIdValidators, validateRequest, getChef);
router.get(
  "/:id/recipes",
  chefIdValidators,
  chefListValidators,
  validateRequest,
  getChefRecipes,
);
router.get(
  "/:id/bookmarks",
  chefIdValidators,
  chefListValidators,
  validateRequest,
  getChefBookmarks,
);

export default router;