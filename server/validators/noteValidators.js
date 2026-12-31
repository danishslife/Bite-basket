import { body, param } from "express-validator";

export const noteBodyValidators = [
  body("body")
    .trim()
    .isLength({ min: 1, max: 400 })
    .withMessage("Note must be 1–400 characters"),
];

export const noteIdValidators = [
  param("noteId").isMongoId().withMessage("Invalid note id"),
];
