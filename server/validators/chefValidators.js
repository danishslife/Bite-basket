import { param, query } from "express-validator";

export const chefIdValidators = [
  param("id").isMongoId().withMessage("Invalid cook id"),
];

export const chefListValidators = [
  query("page").optional().isInt({ min: 1, max: 500 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 48 }).toInt(),
];
