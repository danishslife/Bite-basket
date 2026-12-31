import { body } from "express-validator";

export const registerValidators = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be 2–80 characters"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Valid email is required")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6, max: 128 })
    .withMessage("Password must be 6–128 characters"),
];

export const loginValidators = [
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

export const profileUpdateValidators = [
  body("firstName")
    .optional()
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage("First name must be 1–40 characters"),
  body("lastName")
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage("Last name must be at most 40 characters"),
  body("avatar")
    .optional()
    .isString()
    .isLength({ max: 2048 })
    .withMessage("Avatar URL is too long"),
  body("currentPassword").optional().isString(),
  body("newPassword")
    .optional()
    .isLength({ min: 6, max: 128 })
    .withMessage("New password must be 6–128 characters"),
];