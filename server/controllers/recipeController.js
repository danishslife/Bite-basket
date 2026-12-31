// server/controllers/recipeController.js
import Recipe from "../models/Recipe.js";
import RecipeRating from "../models/RecipeRating.js";
import RecipeComment from "../models/RecipeComment.js";
import RecipeNote from "../models/RecipeNote.js";
import User from "../models/User.js";
import {
  pickRecipeCreateBody,
  pickRecipeUpdateBody,
} from "../utils/recipePayload.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const refreshRecipeRatingStats = async (recipeId) => {
  const [agg] = await RecipeRating.aggregate([
    { $match: { recipe: recipeId } },
    {
      $group: {
        _id: null,
        avg: { $avg: "$value" },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating = agg ? Math.round(agg.avg * 10) / 10 : 0;
  const ratingCount = agg?.count ?? 0;

  await Recipe.findByIdAndUpdate(recipeId, { rating, ratingCount });
  return { rating, ratingCount };
};

const buildRecipeFilter = (query) => {
  const filter = {};
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const cuisine = typeof query.cuisine === "string" ? query.cuisine.trim() : "";
  const difficulty =
    typeof query.difficulty === "string" ? query.difficulty.trim() : "";
  const mealType =
    typeof query.mealType === "string" ? query.mealType.trim() : "";
  const maxTime = Number.parseInt(query.maxTime, 10);

  if (cuisine) {
    filter.cuisine = new RegExp(`^${escapeRegex(cuisine)}$`, "i");
  }

  if (["Easy", "Medium", "Hard"].includes(difficulty)) {
    filter.difficulty = difficulty;
  }

  if (mealType) {
    filter.mealType = new RegExp(`^${escapeRegex(mealType)}$`, "i");
  }

  if (Number.isFinite(maxTime) && maxTime > 0) {
    filter.$expr = {
      $lte: [{ $add: ["$prepTimeMinutes", "$cookTimeMinutes"] }, maxTime],
    };
  }

  return { filter, search, cuisine, difficulty, mealType, maxTime };
};

const applySearchFilter = (filter, search, useText) => {
  if (!search) return { ...filter, usedText: false };

  if (useText) {
    return { ...filter, $text: { $search: search }, usedText: true };
  }

  const pattern = new RegExp(escapeRegex(search), "i");
  return {
    ...filter,
    $or: [
      { name: pattern },
      { cuisine: pattern },
      { tags: pattern },
      { ingredients: pattern },
    ],
    usedText: false,
  };
};

/**
 * Get recipes with search, filters, and pagination
 * @route   GET /api/recipes
 * @method  GET
 * @access  Public
 * @query   search, cuisine, difficulty, mealType, maxTime, sort, page, limit
 */
const getAllRecipes = async (req, res) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 12), 48);
    const skip = (page - 1) * limit;
    const sortKey =
      typeof req.query.sort === "string" ? req.query.sort.trim() : "newest";

    const {
      filter: baseFilter,
      search,
      cuisine,
      difficulty,
      mealType,
      maxTime,
    } = buildRecipeFilter(req.query);

    const runQuery = async (useText) => {
      const { usedText, ...filter } = applySearchFilter(
        baseFilter,
        search,
        useText,
      );

      let sort = { createdAt: -1 };
      const projection = {};

      if (sortKey === "rating") {
        sort = { rating: -1, createdAt: -1 };
      } else if (sortKey === "quick") {
        sort = { prepTimeMinutes: 1, cookTimeMinutes: 1, createdAt: -1 };
      } else if (usedText && (sortKey === "relevant" || sortKey === "newest")) {
        if (sortKey === "relevant" || !req.query.sort) {
          sort = { score: { $meta: "textScore" } };
          projection.score = { $meta: "textScore" };
        }
      }

      const query = Recipe.find(filter, projection)
        .populate("postedBy", "name avatar")
        .sort(sort)
        .skip(skip)
        .limit(limit);

      const [recipes, total] = await Promise.all([
        query.exec(),
        Recipe.countDocuments(filter),
      ]);

      return { recipes, total };
    };

    let result;
    try {
      result = await runQuery(Boolean(search));
    } catch (error) {
      if (search) {
        result = await runQuery(false);
      } else {
        throw error;
      }
    }

    const totalPages = Math.max(1, Math.ceil(result.total / limit) || 1);

    return res.status(200).json({
      recipes: result.recipes,
      page,
      limit,
      total: result.total,
      totalPages: result.total === 0 ? 0 : totalPages,
      filters: {
        search,
        cuisine,
        difficulty,
        mealType,
        maxTime: Number.isFinite(maxTime) && maxTime > 0 ? maxTime : "",
        sort: sortKey,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Distinct filter values for the discovery UI
 * @route   GET /api/recipes/facets
 * @method  GET
 * @access  Public
 */
const getRecipeFacets = async (req, res) => {
  try {
    const [cuisines, mealTypes] = await Promise.all([
      Recipe.distinct("cuisine"),
      Recipe.distinct("mealType"),
    ]);

    const sortAlpha = (a, b) => a.localeCompare(b);

    return res.status(200).json({
      cuisines: cuisines.filter(Boolean).sort(sortAlpha),
      mealTypes: mealTypes.filter(Boolean).sort(sortAlpha),
      difficulties: ["Easy", "Medium", "Hard"],
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Get recipes posted by the authenticated user
 * @route   GET /api/recipes/user/me
 * @method  GET
 * @access  Private
 */
const getMyRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ postedBy: req.user._id }).populate(
      "postedBy",
      "name email",
    );

    return res.status(200).json(recipes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Get a single recipe by id
 * @route   GET /api/recipes/:id
 * @method  GET
 * @access  Public
 */
const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate(
      "postedBy",
      "name avatar",
    );

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const payload = recipe.toObject();

    if (req.user) {
      const mine = await RecipeRating.findOne({
        user: req.user._id,
        recipe: recipe._id,
      });
      payload.userRating = mine?.value ?? null;
    }

    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Rate a recipe (1–5); upserts one rating per user
 * @route   PUT /api/recipes/:id/rate
 * @method  PUT
 * @access  Private
 */
const rateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const value = req.body.rating;

    await RecipeRating.findOneAndUpdate(
      { user: req.user._id, recipe: recipe._id },
      { value },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const { rating, ratingCount } = await refreshRecipeRatingStats(recipe._id);

    return res.status(200).json({
      rating,
      ratingCount,
      userRating: value,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Create a new recipe
 * @route   POST /api/recipes
 * @method  POST
 * @access  Private
 */
const createRecipe = async (req, res) => {
  try {
    let fields;
    try {
      fields = pickRecipeCreateBody(req.body);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    const recipe = await Recipe.create({
      ...fields,
      postedBy: req.user._id,
    });

    return res.status(201).json(recipe);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Update a recipe
 * @route   PUT /api/recipes/:id
 * @method  PUT
 * @access  Private
 */
const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    if (recipe.postedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this recipe" });
    }

    let fields;
    try {
      fields = pickRecipeUpdateBody(req.body);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    Object.assign(recipe, fields);

    const updatedRecipe = await recipe.save();

    return res.status(200).json(updatedRecipe);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Delete a recipe
 * @route   DELETE /api/recipes/:id
 * @method  DELETE
 * @access  Private
 */
const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    if (recipe.postedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this recipe" });
    }

    await recipe.deleteOne();
    await Promise.all([
      RecipeComment.deleteMany({ recipe: recipe._id }),
      RecipeRating.deleteMany({ recipe: recipe._id }),
      RecipeNote.deleteMany({ recipe: recipe._id }),
      User.updateMany(
        { bookmarks: req.params.id },
        { $pull: { bookmarks: req.params.id } },
      ),
    ]);

    return res.status(200).json({ message: "Recipe deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Bookmark or unbookmark a recipe for the logged in user
 * @route   PUT /api/recipes/:id/bookmark
 * @method  PUT
 * @access  Private
 */
const bookmarkRecipe = async (req, res) => {
  try {
    const recipeExists = await Recipe.exists({ _id: req.params.id });
    if (!recipeExists) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isBookmarked = user.bookmarks.some(
      (bookmarkId) => bookmarkId.toString() === req.params.id,
    );

    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter(
        (bookmarkId) => bookmarkId.toString() !== req.params.id,
      );
      await user.save();

      return res.status(200).json({ message: "Recipe removed from bookmarks" });
    }

    user.bookmarks.push(req.params.id);
    await user.save();

    return res.status(200).json({ message: "Recipe bookmarked" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export {
  getAllRecipes,
  getRecipeFacets,
  getMyRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  bookmarkRecipe,
  rateRecipe,
};
