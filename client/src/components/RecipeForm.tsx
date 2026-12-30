import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import type { Recipe } from "../types";
import { recipeImageUrl } from "../utils/recipeImage";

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

export const RecipeForm = ({ mode, recipeId }: RecipeFormProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();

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
          navigate("/profile", { replace: true });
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
  }, [mode, recipeId, user, navigate]);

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
        navigate(`/recipes/${recipeId}`);
      } else {
        const { data } = await api.post<Recipe>("/recipes", payload);
        navigate(`/recipes/${data._id}`);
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

  const inputStyle = (field: string): React.CSSProperties => ({
    width: "100%",
    padding: "12px 16px",
    border: `2px solid ${focusedField === field ? "var(--secondary-color)" : "#eee"}`,
    borderRadius: "var(--border-radius-s)",
    fontSize: "var(--font-size-s)",
    fontFamily: "inherit",
    outline: "none",
    transition: "border-color 0.3s ease",
    boxSizing: "border-box",
  });

  const labelStyle: React.CSSProperties = {
    display: "block",
    marginBottom: 6,
    color: "var(--dark-color)",
    fontSize: "var(--font-size-s)",
    fontWeight: "var(--font-weight-semibold)" as unknown as number,
  };

  const sectionHeadingStyle = (first?: boolean): React.CSSProperties => ({
    color: "var(--primary-color)",
    fontSize: "var(--font-size-m)",
    fontWeight: "var(--font-weight-semibold)" as unknown as number,
    paddingBottom: 8,
    borderBottom: "2px solid var(--secondary-color)",
    marginBottom: 20,
    marginTop: first ? 0 : 32,
  });

  const helperTextStyle: React.CSSProperties = {
    fontSize: "0.8rem",
    color: "#888",
    marginTop: 4,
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

  const title =
    mode === "edit" ? "Edit Your Recipe" : "Share Your Recipe";
  const subtitle =
    mode === "edit"
      ? "Update your dish for the BiteBasket community"
      : "Share your favorite dish with the BiteBasket community";
  const submitLabel = mode === "edit" ? "Save Changes" : "Share Recipe";
  const loadingLabel = mode === "edit" ? "Saving..." : "Sharing...";

  if (pageLoading) {
    return (
      <div className="recipe_form_page">
        <p className="recipe_page_message">Loading recipe...</p>
      </div>
    );
  }

  const previewSrc = isValidImageUrl(formData.image)
    ? formData.image
    : recipeImageUrl(formData.image);

  return (
    <div className="recipe_form_page">
      <div className="recipe_form_header">
        <div className="section_content" style={{ textAlign: "center" }}>
          <h1 className="recipe_form_title">{title}</h1>
          <p className="recipe_form_subtitle">{subtitle}</p>
        </div>
      </div>

      <form className="recipe_form_card" onSubmit={handleSubmit}>
        <h3 style={sectionHeadingStyle(true)}>Basic Info</h3>
        <div className="recipe_form_grid recipe_form_grid--2">
          <div className="recipe_form_full">
            <label style={labelStyle}>Recipe Name *</label>
            <input
              type="text"
              placeholder="e.g. Chicken Biryani"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              onFocus={() => setFocusedField("name")}
              onBlur={() => setFocusedField(null)}
              required
              style={inputStyle("name")}
            />
          </div>
          <div>
            <label style={labelStyle}>Cuisine *</label>
            <input
              type="text"
              placeholder="e.g. Pakistani, Italian, Mexican"
              value={formData.cuisine}
              onChange={(e) => updateField("cuisine", e.target.value)}
              onFocus={() => setFocusedField("cuisine")}
              onBlur={() => setFocusedField(null)}
              required
              style={inputStyle("cuisine")}
            />
          </div>
          <div>
            <label style={labelStyle}>Difficulty *</label>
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
              style={inputStyle("difficulty")}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <h3 style={sectionHeadingStyle()}>Time & Servings</h3>
        <div className="recipe_form_grid recipe_form_grid--3">
          <div>
            <label style={labelStyle}>Prep Time (mins) *</label>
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
              style={inputStyle("prepTimeMinutes")}
            />
          </div>
          <div>
            <label style={labelStyle}>Cook Time (mins) *</label>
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
              style={inputStyle("cookTimeMinutes")}
            />
          </div>
          <div>
            <label style={labelStyle}>Servings *</label>
            <input
              type="number"
              min={1}
              placeholder="e.g. 4"
              value={formData.servings || ""}
              onChange={(e) => updateField("servings", Number(e.target.value))}
              onFocus={() => setFocusedField("servings")}
              onBlur={() => setFocusedField(null)}
              required
              style={inputStyle("servings")}
            />
          </div>
        </div>

        <h3 style={sectionHeadingStyle()}>Optional Details</h3>
        <div className="recipe_form_grid recipe_form_grid--2">
          <div>
            <label style={labelStyle}>Calories per Serving (optional)</label>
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
              style={inputStyle("caloriesPerServing")}
            />
          </div>
        </div>

        <h3 style={sectionHeadingStyle()}>Tags & Meal Type</h3>
        <div className="recipe_form_grid recipe_form_grid--2">
          <div>
            <label style={labelStyle}>Tags (optional)</label>
            <input
              type="text"
              placeholder="e.g. Spicy, Comfort Food, Quick"
              value={formData.tags}
              onChange={(e) => updateField("tags", e.target.value)}
              onFocus={() => setFocusedField("tags")}
              onBlur={() => setFocusedField(null)}
              style={inputStyle("tags")}
            />
            <p style={helperTextStyle}>Separate tags with commas</p>
          </div>
          <div>
            <label style={labelStyle}>Meal Type (optional)</label>
            <input
              type="text"
              placeholder="e.g. Breakfast, Lunch, Dinner"
              value={formData.mealType}
              onChange={(e) => updateField("mealType", e.target.value)}
              onFocus={() => setFocusedField("mealType")}
              onBlur={() => setFocusedField(null)}
              style={inputStyle("mealType")}
            />
            <p style={helperTextStyle}>Separate meal types with commas</p>
          </div>
        </div>

        <h3 style={sectionHeadingStyle()}>Image</h3>
        <div>
          <label style={labelStyle}>Image URL (optional)</label>
          <input
            type="text"
            placeholder="https://example.com/image.jpg"
            value={formData.image}
            onChange={(e) => updateField("image", e.target.value)}
            onFocus={() => setFocusedField("image")}
            onBlur={() => setFocusedField(null)}
            style={inputStyle("image")}
          />
          <p style={helperTextStyle}>Paste a direct link to an image of your dish</p>
          {(isValidImageUrl(formData.image) || formData.image === "") && (
            <img
              src={previewSrc}
              alt="Recipe preview"
              className="recipe_form_image_preview"
            />
          )}
        </div>

        <h3 style={sectionHeadingStyle()}>Ingredients</h3>
        {formData.ingredients.map((ingredient, index) => (
          <div key={index} className="recipe_form_dynamic_row">
            <input
              type="text"
              placeholder={`Ingredient ${index + 1}`}
              value={ingredient}
              onChange={(e) => updateIngredient(index, e.target.value)}
              onFocus={() => setFocusedField(`ingredient-${index}`)}
              onBlur={() => setFocusedField(null)}
              style={{ ...inputStyle(`ingredient-${index}`), flex: 1 }}
            />
            {formData.ingredients.length > 1 && (
              <button
                type="button"
                className="recipe_form_remove_btn"
                onClick={() => removeIngredient(index)}
                aria-label="Remove ingredient"
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button type="button" className="recipe_form_add_btn" onClick={addIngredient}>
          Add Ingredient
        </button>

        <h3 style={sectionHeadingStyle()}>Instructions</h3>
        {formData.instructions.map((instruction, index) => (
          <div key={index} style={{ marginBottom: 10 }}>
            <label
              style={{
                ...labelStyle,
                fontSize: "0.85rem",
                color: "var(--primary-color)",
              }}
            >
              Step {index + 1}
            </label>
            <div className="recipe_form_dynamic_row recipe_form_dynamic_row--top">
              <textarea
                rows={3}
                placeholder={`Describe step ${index + 1}`}
                value={instruction}
                onChange={(e) => updateInstruction(index, e.target.value)}
                onFocus={() => setFocusedField(`instruction-${index}`)}
                onBlur={() => setFocusedField(null)}
                style={{
                  ...inputStyle(`instruction-${index}`),
                  flex: 1,
                  resize: "vertical",
                }}
              />
              {formData.instructions.length > 1 && (
                <button
                  type="button"
                  className="recipe_form_remove_btn"
                  onClick={() => removeInstruction(index)}
                  aria-label="Remove step"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
        <button type="button" className="recipe_form_add_btn" onClick={addInstruction}>
          Add Step
        </button>

        <button
          type="submit"
          disabled={loading}
          className="recipe_form_submit"
        >
          {loading ? loadingLabel : submitLabel}
        </button>

        {error && <p className="recipe_form_error">{error}</p>}
      </form>
    </div>
  );
};