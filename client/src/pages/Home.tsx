import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { RecipeCard } from "../components/RecipeCard";
import { RecipeFilters } from "../components/RecipeFilters";
import { RecipeGridSkeleton } from "../components/RecipeGridSkeleton";
import { bookmarkIdSet } from "../utils/bookmarks";
import type { Recipe, RecipeFacets, RecipeListResponse } from "../types";
import burgerImg from "../assets/burger-frenchfries.png";

const PAGE_SIZE = 12;

export const Home = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const recipeSectionRef = useRef<HTMLElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const cuisine = searchParams.get("cuisine") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const mealType = searchParams.get("mealType") ?? "";
  const maxTime = searchParams.get("maxTime") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [facets, setFacets] = useState<RecipeFacets | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  const hasActiveFilters = Boolean(
    search || cuisine || difficulty || mealType || maxTime || sort !== "newest",
  );

  const updateParams = (updates: Record<string, string>, resetPage = true) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (value) next.set(key, value);
          else next.delete(key);
        });
        if (resetPage) next.delete("page");
        return next;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === search) return;
      updateParams({ search: trimmed });
    }, 400);

    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce search input only
  }, [searchInput]);

  useEffect(() => {
    const fetchFacets = async () => {
      try {
        const { data } = await api.get<RecipeFacets>("/recipes/facets");
        setFacets(data);
      } catch {
        setFacets({
          cuisines: [],
          mealTypes: [],
          difficulties: ["Easy", "Medium", "Hard"],
        });
      }
    };

    fetchFacets();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchRecipes = async () => {
      setRefreshing(true);
      setError(null);
      try {
        const { data } = await api.get<RecipeListResponse>("/recipes", {
          params: {
            search: search || undefined,
            cuisine: cuisine || undefined,
            difficulty: difficulty || undefined,
            mealType: mealType || undefined,
            maxTime: maxTime || undefined,
            sort,
            page,
            limit: PAGE_SIZE,
          },
          signal: controller.signal,
        });
        setRecipes(data.recipes);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } catch (err: unknown) {
        if (
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code: string }).code === "ERR_CANCELED"
        ) {
          return;
        }
        setError("Failed to load recipes. Please try again later.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    fetchRecipes();
    return () => controller.abort();
  }, [search, cuisine, difficulty, mealType, maxTime, sort, page]);

  useEffect(() => {
    setBookmarkedIds(bookmarkIdSet(user?.bookmarks));
  }, [user]);

  const toggleBookmark = async (e: React.MouseEvent, recipeId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/login");
      return;
    }

    try {
      await api.put(`/recipes/${recipeId}/bookmark`);
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (next.has(recipeId)) {
          next.delete(recipeId);
        } else {
          next.add(recipeId);
        }
        return next;
      });
      await refreshUser();
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        (err as { response: { status: number } }).response.status === 401
      ) {
        navigate("/login");
      }
    }
  };

  const scrollToRecipes = () => {
    recipeSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const goToPage = (nextPage: number) => {
    updateParams({ page: nextPage > 1 ? String(nextPage) : "" }, false);
    recipeSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      <section className="hero_section">
        <div className="section_content">
          <div className="hero_details">
            <span
              className="subtitle_tag"
              style={{
                color: "var(--secondary-color)",
                fontSize: "var(--font-size-m)",
              }}
            >
              Explore. Cook. Enjoy.
            </span>
            <h2
              className="title"
              style={{ fontFamily: "'Miniver', sans-serif" }}
            >
              BiteBasket
            </h2>
            <h3 className="subtitle">Your Recipe Discovery Hub</h3>
            <p className="description">
              Discover curated recipes from around the world. From quick weeknight
              dinners to weekend feasts, save favorites to your collection and share
              your own creations.
            </p>
            <div className="buttons">
              <button type="button" className="button" onClick={scrollToRecipes}>
                Explore Recipes
              </button>
              {user ? (
                <button
                  type="button"
                  className="button contact_us"
                  onClick={() => navigate("/profile")}
                >
                  My Profile
                </button>
              ) : (
                <button
                  type="button"
                  className="button contact_us"
                  onClick={() => navigate("/login")}
                >
                  Join Free
                </button>
              )}
            </div>
          </div>
          <div className="image_wrapper">
            <img
              src={burgerImg}
              alt="Delicious food"
              style={{
                width: "100%",
                objectFit: "contain",
              }}
            />
          </div>
        </div>
      </section>

      <section className="menu_section" ref={recipeSectionRef} id="recipes">
        <h2 className="section_title">Our Recipes</h2>
        <p className="section_lead section_content">
          Search, filter, and find your next favorite meal.
        </p>
        <div className="section_content">
          <RecipeFilters
            search={searchInput}
            cuisine={cuisine}
            difficulty={difficulty}
            mealType={mealType}
            maxTime={maxTime}
            sort={sort}
            facets={facets}
            total={total}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={setSearchInput}
            onCuisineChange={(value) => updateParams({ cuisine: value })}
            onDifficultyChange={(value) => updateParams({ difficulty: value })}
            onMealTypeChange={(value) => updateParams({ mealType: value })}
            onMaxTimeChange={(value) => updateParams({ maxTime: value })}
            onSortChange={(value) =>
              updateParams({ sort: value === "newest" ? "" : value })
            }
            onClear={clearFilters}
          />

          {loading ? (
            <RecipeGridSkeleton />
          ) : error ? (
            <p className="recipe_page_message recipe_page_message--error">
              {error}
            </p>
          ) : recipes.length === 0 ? (
            <div className="recipe_empty_state">
              <div className="recipe_empty_icon" aria-hidden="true">
                🔍
              </div>
              <p className="recipe_empty_title">No recipes match those filters</p>
              <p className="recipe_empty_text">
                Try a different search, cuisine, or clear the filters to see
                everything.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="recipe_primary_link recipe_primary_link--button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <ul className={`menu_list${refreshing ? " is-refreshing" : ""}`}>
                {recipes.map((recipe) => (
                  <RecipeCard
                    key={recipe._id}
                    recipe={recipe}
                    bookmarked={bookmarkedIds.has(recipe._id)}
                    onBookmarkClick={toggleBookmark}
                  />
                ))}
              </ul>

              {totalPages > 1 && (
                <nav className="recipe_pagination" aria-label="Recipe pages">
                  <button
                    type="button"
                    className="recipe_page_btn"
                    onClick={() => goToPage(page - 1)}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>
                  <span className="recipe_page_status">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="recipe_page_btn"
                    onClick={() => goToPage(page + 1)}
                    disabled={page >= totalPages}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      <section className="about_section" id="about">
        <div className="section_content">
          <div className="about_image_wrapper">
            <img
              className="about-image"
              src="https://cdn.dummyjson.com/recipe-images/22.webp"
              alt="About BiteBasket"
            />
          </div>
          <div className="about_details">
            <h2 className="section_title">About Us</h2>
            <p className="about_text">
              BiteBasket is a community-driven recipe platform where food lovers
              share their favorite dishes. Whether you&apos;re a seasoned chef or
              just starting your culinary journey, you&apos;ll find inspiration for
              every meal, every day.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};