import User from "../models/User.js";
import Recipe from "../models/Recipe.js";

const PUBLIC_AUTHOR = "name avatar";

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const publicChefPayload = (user, recipeCount, bookmarkCount) => ({
  _id: user._id,
  name: user.name,
  avatar: user.avatar || "",
  createdAt: user.createdAt,
  recipeCount,
  bookmarkCount,
});

export const getChef = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("name avatar createdAt bookmarks");

    if (!user) {
      return res.status(404).json({ message: "Cook not found" });
    }

    const [recipeCount, liveBookmarks] = await Promise.all([
      Recipe.countDocuments({ postedBy: user._id }),
      Recipe.countDocuments({ _id: { $in: user.bookmarks || [] } }),
    ]);

    return res.status(200).json(publicChefPayload(user, recipeCount, liveBookmarks));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getChefRecipes = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("_id");
    if (!user) {
      return res.status(404).json({ message: "Cook not found" });
    }

    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 12), 48);
    const skip = (page - 1) * limit;

    const filter = { postedBy: user._id };
    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate("postedBy", PUBLIC_AUTHOR)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Recipe.countDocuments(filter),
    ]);

    return res.status(200).json({
      recipes,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)) || 1,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getChefBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("bookmarks");
    if (!user) {
      return res.status(404).json({ message: "Cook not found" });
    }

    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 12), 48);
    const skip = (page - 1) * limit;

    const ids = (user.bookmarks || []).map((id) => id.toString()).reverse();
    const recipesAll = await Recipe.find({ _id: { $in: ids } }).populate(
      "postedBy",
      PUBLIC_AUTHOR,
    );

    const byId = new Map(recipesAll.map((recipe) => [recipe._id.toString(), recipe]));
    const ordered = ids.map((id) => byId.get(id)).filter(Boolean);
    const total = ordered.length;
    const recipes = ordered.slice(skip, skip + limit);

    return res.status(200).json({
      recipes,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit) || 1),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
