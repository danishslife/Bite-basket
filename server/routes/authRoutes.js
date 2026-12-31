// server/routes/authRoutes.js
import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { authRateLimiter, writeRateLimiter } from "../middleware/rateLimit.js";
import {
  loginValidators,
  registerValidators,
  profileUpdateValidators,
} from "../validators/authValidators.js";

const router = express.Router();

router.post(
  "/register",
  authRateLimiter,
  registerValidators,
  validateRequest,
  registerUser,
);
router.post(
  "/login",
  authRateLimiter,
  loginValidators,
  validateRequest,
  loginUser,
);
router.post("/logout", logoutUser);
router.get("/profile", protect, getUserProfile);
router.put(
  "/profile",
  protect,
  writeRateLimiter,
  profileUpdateValidators,
  validateRequest,
  updateUserProfile,
);

export default router;