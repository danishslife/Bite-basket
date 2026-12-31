import Recipe from "../models/Recipe.js";
import RecipeComment from "../models/RecipeComment.js";

const PUBLIC_USER = "name avatar";

export const listComments = async (req, res) => {
  try {
    const exists = await Recipe.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const comments = await RecipeComment.find({ recipe: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("user", PUBLIC_USER)
      .lean();

    return res.status(200).json({ comments });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createComment = async (req, res) => {
  try {
    const exists = await Recipe.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const comment = await RecipeComment.create({
      recipe: req.params.id,
      user: req.user._id,
      body: req.body.body.trim(),
    });

    await comment.populate("user", PUBLIC_USER);
    return res.status(201).json(comment);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await RecipeComment.findById(req.params.commentId);
    if (!comment || comment.recipe.toString() !== req.params.id) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isAuthor = comment.user.toString() === req.user._id.toString();
    if (!isAuthor) {
      const recipe = await Recipe.findById(req.params.id).select("postedBy");
      const isRecipeOwner =
        recipe?.postedBy?.toString() === req.user._id.toString();
      if (!isRecipeOwner) {
        return res
          .status(403)
          .json({ message: "Not authorized to delete this comment" });
      }
    }

    await comment.deleteOne();
    return res.status(200).json({ message: "Comment deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
