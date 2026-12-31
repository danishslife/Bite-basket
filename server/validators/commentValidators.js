import { body, param } from "express-validator";

export const commentBodyValidators = [
  body("body")
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage("Comment must be 1–500 characters"),
];

export const commentIdValidators = [
  param("commentId").isMongoId().withMessage("Invalid comment id"),
];
