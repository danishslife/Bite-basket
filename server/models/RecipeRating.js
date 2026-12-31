import mongoose from "mongoose";

const recipeRatingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    value: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true },
);

recipeRatingSchema.index({ user: 1, recipe: 1 }, { unique: true });
recipeRatingSchema.index({ recipe: 1 });

const RecipeRating = mongoose.model("RecipeRating", recipeRatingSchema);
export default RecipeRating;