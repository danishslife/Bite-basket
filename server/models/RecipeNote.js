import mongoose from "mongoose";

const recipeNoteSchema = new mongoose.Schema(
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
    body: { type: String, required: true, trim: true, maxlength: 400 },
  },
  { timestamps: true },
);

recipeNoteSchema.index({ user: 1, recipe: 1, createdAt: -1 });

const RecipeNote = mongoose.model("RecipeNote", recipeNoteSchema);
export default RecipeNote;
