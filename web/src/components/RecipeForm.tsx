"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { Recipe } from "@/types";
import { recipeImageUrl } from "@/utils/recipeImage";

interface RecipeFormData {
  name: string;
  cuisine: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  caloriesPerServing: number;
  tags: string;
  mealType: string;
  image: string;
  ingredients: string[];
  instructions: string[];
}

const emptyForm = (): RecipeFormData => ({
  name: "",
  cuisine: "",
  difficulty: "Easy",
  prepTimeMinutes: 0,
  cookTimeMinutes: 0,
  servings: 0,
  caloriesPerServing: 0,
  tags: "",
  mealType: "",
  image: "",
  ingredients: ["", "", ""],
  instructions: ["", "", ""],
});

function recipeToForm(recipe: Recipe): RecipeFormData {
  return {
    name: recipe.name,
    cuisine: recipe.cuisine,
    difficulty: recipe.difficulty,
    prepTimeMinutes: recipe.prepTimeMinutes,
    cookTimeMinutes: recipe.cookTimeMinutes,
    servings: recipe.servings,
    caloriesPerServing: recipe.caloriesPerServing ?? 0,
    tags: (recipe.tags ?? []).join(", "),
    mealType: (recipe.mealType ?? []).join(", "),
    image: recipe.image ?? "",
    ingredients:
      recipe.ingredients.length > 0 ? [...recipe.ingredients] : [""],
    instructions:
      recipe.instructions.length > 0 ? [...recipe.instructions] : [""],
  };
}

interface RecipeFormProps {
  mode: "create" | "edit";
  recipeId?: string;
}

const inputClass = (focused: boolean) =>
  `w-full rounded-lg border-2 px-4 py-3 text-sm outline-none transition box-border ${
    focused ? "border-secondary" : "border-neutral-200"
  }`;

export const RecipeForm = ({ mode, recipeId }: RecipeFormProps) => {
  const { user } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState<RecipeFormData>(emptyForm);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(mode === "edit");
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode !== "edit" || !recipeId) return;

    const load = async () => {
      try {
        const { data } = await api.get<Recipe>(`/recipes/${recipeId}`);
        if (user && data.postedBy._id !== user._id) {
          router.replace("/profile");
          return;
        }
        setFormData(recipeToForm(data));
      } catch {
        setError("Could not load this recipe.");
      } finally {
        setPageLoading(false);
      }
    };

    load();
  }, [mode, recipeId, user, router]);

  const updateField = <K extends keyof RecipeFormData>(
    key: K,
    value: RecipeFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const updateIngredient = (index: number, value: string) => {
    const updated = [...formData.ingredients];
    updated[index] = value;
    updateField("ingredients", updated);
  };

  const addIngredient = () =>
    updateField("ingredients", [...formData.ingredients, ""]);

  const removeIngredient = (index: number) => {
    updateField(
      "ingredients",
      formData.ingredients.filter((_, i) => i !== index),
    );
  };

  const updateInstruction = (index: number, value: string) => {
    const updated = [...formData.instructions];
    updated[index] = value;
    updateField("instructions", updated);
  };

  const addInstruction = () =>
    updateField("instructions", [...formData.instructions, ""]);

  const removeInstruction = (index: number) => {
    updateField(
      "instructions",
      formData.instructions.filter((_, i) => i !== index),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.cuisine.trim() ||
      !formData.difficulty ||
      !formData.prepTimeMinutes ||
      !formData.cookTimeMinutes ||
      !formData.servings
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const filteredIngredients = formData.ingredients.filter((i) => i.trim());
    const filteredInstructions = formData.instructions.filter((i) => i.trim());

    if (filteredIngredients.length < 1) {
      setError("Please add at least one ingredient.");
      return;
    }
    if (filteredInstructions.length < 1) {
      setError("Please add at least one instruction.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      cuisine: formData.cuisine.trim(),
      difficulty: formData.difficulty,
      prepTimeMinutes: Number(formData.prepTimeMinutes),
      cookTimeMinutes: Number(formData.cookTimeMinutes),
      servings: Number(formData.servings),
      caloriesPerServing: Number(formData.caloriesPerServing) || 0,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      mealType: formData.mealType
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      image: formData.image.trim(),
      ingredients: filteredIngredients,
      instructions: filteredInstructions,
    };

    setLoading(true);
    try {
      if (mode === "edit" && recipeId) {
        await api.put(`/recipes/${recipeId}`, payload);
        router.push(`/recipes/${recipeId}`);
      } else {
        const { data } = await api.post<Recipe>("/recipes", payload);
        router.push(`/recipes/${data._id}`);
      }
    } catch {
      setError(
        mode === "edit"
          ? "Failed to update recipe. Please try again."
          : "Failed to share recipe. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const isValidImageUrl = (url: string) => {
    if (!url.trim()) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  };

  const title = mode === "edit" ? "Edit Your Recipe" : "Share Your Recipe";
  const subtitle =
    mode === "edit"
      ? "Update your dish for the BiteBasket community"
      : "Share your favorite dish with the BiteBasket community";
  const submitLabel = mode === "edit" ? "Save Changes" : "Share Recipe";
  const loadingLabel = mode === "edit" ? "Saving..." : "Sharing...";

  if (pageLoading) {
    return (
      <div className="py-20 text-center text-neutral-600">Loading recipe...</div>
    );
  }

  const previewSrc = isValidImageUrl(formData.image)
    ? formData.image
    : recipeImageUrl(formData.image);

  const sectionHeading = (first?: boolean) =>
    `text-lg font-semibold text-primary border-b-2 border-secondary pb-2 mb-5 ${
      first ? "" : "mt-8"
    }`;

  return (
    <div className="bg-[#faf4f5] pb-16">
      <div className="bg-primary py-12 text-center text-white">
        <FormHeader title={title} subtitle={subtitle} />
      </div>

      <form
        className="mx-auto mt-[-2rem] max-w-3xl rounded-2xl bg-white p-6 shadow-lg md:p-10"
        onSubmit={handleSubmit}
      >
        <h3 className={sectionHeading(true)}>Basic Info</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <FieldLabel>Recipe Name *</FieldLabel>
            <input
              type="text"
              placeholder="e.g. Chicken Biryani"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              onFocus={() => setFocusedField("name")}
              onBlur={() => setFocusedField(null)}
              required
              className={inputClass(focusedField === "name")}
            />
          </div>
          <div>
            <FieldLabel>Cuisine *</FieldLabel>
            <input
              type="text"
              placeholder="e.g. Pakistani, Italian, Mexican"
              value={formData.cuisine}
              onChange={(e) => updateField("cuisine", e.target.value)}
              onFocus={() => setFocusedField("cuisine")}
              onBlur={() => setFocusedField(null)}
              required
              className={inputClass(focusedField === "cuisine")}
            />
          </div>
          <div>
            <FieldLabel>Difficulty *</FieldLabel>
            <select
              value={formData.difficulty}
              onChange={(e) =>
                updateField(
                  "difficulty",
                  e.target.value as RecipeFormData["difficulty"],
                )
              }
              onFocus={() => setFocusedField("difficulty")}
              onBlur={() => setFocusedField(null)}
              required
              className={inputClass(focusedField === "difficulty")}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <h3 className={sectionHeading()}>Time & Servings</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <FieldLabel>Prep Time (mins) *</FieldLabel>
            <input
              type="number"
              min={1}
              placeholder="minutes"
              value={formData.prepTimeMinutes || ""}
              onChange={(e) =>
                updateField("prepTimeMinutes", Number(e.target.value))
              }
              onFocus={() => setFocusedField("prepTimeMinutes")}
              onBlur={() => setFocusedField(null)}
              required
              className={inputClass(focusedField === "prepTimeMinutes")}
            />
          </div>
          <div>
            <FieldLabel>Cook Time (mins) *</FieldLabel>
            <input
              type="number"
              min={1}
              placeholder="minutes"
              value={formData.cookTimeMinutes || ""}
              onChange={(e) =>
                updateField("cookTimeMinutes", Number(e.target.value))
              }
              onFocus={() => setFocusedField("cookTimeMinutes")}
              onBlur={() => setFocusedField(null)}
              required
              className={inputClass(focusedField === "cookTimeMinutes")}
            />
          </div>
          <div>
            <FieldLabel>Servings *</FieldLabel>
            <input
              type="number"
              min={1}
              placeholder="e.g. 4"
              value={formData.servings || ""}
              onChange={(e) => updateField("servings", Number(e.target.value))}
              onFocus={() => setFocusedField("servings")}
              onBlur={() => setFocusedField(null)}
              required
              className={inputClass(focusedField === "servings")}
            />
          </div>
        </div>

        <h3 className={sectionHeading()}>Optional Details</h3>
        <div>
          <FieldLabel>Calories per Serving (optional)</FieldLabel>
          <input
            type="number"
            min={0}
            placeholder="e.g. 350"
            value={formData.caloriesPerServing || ""}
            onChange={(e) =>
              updateField("caloriesPerServing", Number(e.target.value))
            }
            onFocus={() => setFocusedField("caloriesPerServing")}
            onBlur={() => setFocusedField(null)}
            className={inputClass(focusedField === "caloriesPerServing")}
          />
        </div>

        <h3 className={sectionHeading()}>Tags & Meal Type</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>Tags (optional)</FieldLabel>
            <input
              type="text"
              placeholder="e.g. Spicy, Comfort Food, Quick"
              value={formData.tags}
              onChange={(e) => updateField("tags", e.target.value)}
              onFocus={() => setFocusedField("tags")}
              onBlur={() => setFocusedField(null)}
              className={inputClass(focusedField === "tags")}
            />
            <p className="mt-1 text-xs text-neutral-500">Separate tags with commas</p>
          </div>
          <div>
            <FieldLabel>Meal Type (optional)</FieldLabel>
            <input
              type="text"
              placeholder="e.g. Breakfast, Lunch, Dinner"
              value={formData.mealType}
              onChange={(e) => updateField("mealType", e.target.value)}
              onFocus={() => setFocusedField("mealType")}
              onBlur={() => setFocusedField(null)}
              className={inputClass(focusedField === "mealType")}
            />
            <p className="mt-1 text-xs text-neutral-500">Separate meal types with commas</p>
          </div>
        </div>

        <h3 className={sectionHeading()}>Image</h3>
        <div>
          <FieldLabel>Image URL (optional)</FieldLabel>
          <input
            type="text"
            placeholder="https://example.com/image.jpg"
            value={formData.image}
            onChange={(e) => updateField("image", e.target.value)}
            onFocus={() => setFocusedField("image")}
            onBlur={() => setFocusedField(null)}
            className={inputClass(focusedField === "image")}
          />
          <p className="mt-1 text-xs text-neutral-500">
            Paste a direct link to an image of your dish
          </p>
          {(isValidImageUrl(formData.image) || formData.image === "") && (
            <div className="relative mt-4 aspect-video w-full max-w-md overflow-hidden rounded-xl">
              <Image
                src={previewSrc}
                alt="Recipe preview"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          )}
        </div>

        <h3 className={sectionHeading()}>Ingredients</h3>
        {formData.ingredients.map((ingredient, index) => (
          <div key={index} className="mb-3 flex gap-2">
            <input
              type="text"
              placeholder={`Ingredient ${index + 1}`}
              value={ingredient}
              onChange={(e) => updateIngredient(index, e.target.value)}
              onFocus={() => setFocusedField(`ingredient-${index}`)}
              onBlur={() => setFocusedField(null)}
              className={`flex-1 ${inputClass(focusedField === `ingredient-${index}`)}`}
            />
            {formData.ingredients.length > 1 && (
              <button
                type="button"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xl text-primary hover:bg-neutral-200"
                onClick={() => removeIngredient(index)}
                aria-label="Remove ingredient"
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-secondary hover:underline"
          onClick={addIngredient}
        >
          + Add Ingredient
        </button>

        <h3 className={sectionHeading()}>Instructions</h3>
        {formData.instructions.map((instruction, index) => (
          <div key={index} className="mb-4">
            <label className="mb-1 block text-sm font-semibold text-primary">
              Step {index + 1}
            </label>
            <div className="flex gap-2">
              <textarea
                rows={3}
                placeholder={`Describe step ${index + 1}`}
                value={instruction}
                onChange={(e) => updateInstruction(index, e.target.value)}
                onFocus={() => setFocusedField(`instruction-${index}`)}
                onBlur={() => setFocusedField(null)}
                className={`flex-1 resize-y ${inputClass(focusedField === `instruction-${index}`)}`}
              />
              {formData.instructions.length > 1 && (
                <button
                  type="button"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xl text-primary hover:bg-neutral-200"
                  onClick={() => removeInstruction(index)}
                  aria-label="Remove step"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-secondary hover:underline"
          onClick={addInstruction}
        >
          + Add Step
        </button>

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-full bg-secondary py-3.5 text-base font-semibold text-primary transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? loadingLabel : submitLabel}
        </button>

        {error && (
          <p className="mt-4 text-center text-sm text-red-600">{error}</p>
        )}
      </form>
    </div>
  );
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-semibold text-neutral-800">
      {children}
    </label>
  );
}

function FormHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-[1300px] px-5">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-white/85">{subtitle}</p>
    </div>
  );
}