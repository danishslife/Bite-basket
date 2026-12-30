import { validationResult } from "express-validator";

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const details = errors.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));

  return res.status(400).json({
    message: details[0]?.message || "Invalid request",
    errors: details,
  });
};