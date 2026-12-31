import mongoose from "mongoose";

const recipeCommentSchema = new mongoose.Schema(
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
    body: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

recipeCommentSchema.index({ recipe: 1, createdAt: -1 });

const RecipeComment = mongoose.model("RecipeComment", recipeCommentSchema);
export default RecipeComment;
