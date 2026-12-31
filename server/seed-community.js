import dotenv from "dotenv";

dotenv.config();

import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Recipe from "./models/Recipe.js";
import RecipeRating from "./models/RecipeRating.js";
import { COOKS, COMMUNITY_PASSWORD } from "./data/communityCooks.js";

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
};

const seedCommunity = async () => {
  try {
    await connectDB();

    const emails = COOKS.map((cook) => cook.email);
    const users = [];

    for (const cook of COOKS) {
      let user = await User.findOne({ email: cook.email });
      if (!user) {
        user = await User.create({
          name: cook.name,
          email: cook.email,
          password: COMMUNITY_PASSWORD,
          avatar: cook.avatar,
        });
        console.log(`Created cook: ${cook.name}`);
      } else {
        user.name = cook.name;
        user.avatar = cook.avatar;
        await user.save();
        console.log(`Updated cook: ${cook.name}`);
      }
      users.push(user);
    }

    const communityIds = users.map((u) => u._id);
    const existingCommunityRecipes = await Recipe.find({
      postedBy: { $in: communityIds },
    }).select("_id");
    const existingIds = existingCommunityRecipes.map((r) => r._id);

    if (existingIds.length > 0) {
      await RecipeRating.deleteMany({
        $or: [
          { recipe: { $in: existingIds } },
          { user: { $in: communityIds } },
        ],
      });
      await Recipe.deleteMany({ _id: { $in: existingIds } });
    }

    const insertedRecipes = [];

    for (let i = 0; i < COOKS.length; i++) {
      const cook = COOKS[i];
      const owner = users[i];
      const docs = cook.recipes.map((recipe) => ({
        ...recipe,
        postedBy: owner._id,
        isSeeded: true,
        rating: 0,
        ratingCount: 0,
      }));
      const created = await Recipe.insertMany(docs);
      insertedRecipes.push(...created);
      console.log(`  ${cook.name}: ${created.length} recipes`);
    }

    const catalog = await Recipe.find({}).select("_id postedBy");
    const ratings = [];

    users.forEach((user, userIndex) => {
      const others = catalog.filter(
        (recipe) => recipe.postedBy.toString() !== user._id.toString(),
      );
      others.forEach((recipe, recipeIndex) => {
        if ((userIndex + recipeIndex) % 3 === 0) {
          const value = 3 + ((userIndex * 5 + recipeIndex * 2) % 3);
          ratings.push({
            user: user._id,
            recipe: recipe._id,
            value,
          });
        }
      });
    });

    if (ratings.length > 0) {
      await RecipeRating.insertMany(ratings, { ordered: false }).catch(() => {});
    }

    const ratedRecipeIds = [...new Set(ratings.map((r) => r.recipe.toString()))];
    for (const id of ratedRecipeIds) {
      await refreshRecipeRatingStats(new mongoose.Types.ObjectId(id));
    }

    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const others = insertedRecipes.filter(
        (recipe) => recipe.postedBy.toString() !== user._id.toString(),
      );
      const start = others.length ? (i * 3) % others.length : 0;
      const stride = others.length >= 16 ? 4 : 1;
      const saved = [];
      for (let k = 0; k < Math.min(4, others.length); k++) {
        saved.push(others[(start + k * stride) % others.length]._id);
      }
      user.bookmarks = saved;
      await user.save();
    }

    console.log(
      `Seeded ${users.length} cooks, ${insertedRecipes.length} recipes, ${ratings.length} ratings`,
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding community cooks: ${error.message}`);
    process.exit(1);
  }
};

seedCommunity();
