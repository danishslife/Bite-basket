"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeFilters } from "@/components/RecipeFilters";
import { RecipeGridSkeleton } from "@/components/RecipeGridSkeleton";
import { bookmarkIdSet } from "@/utils/bookmarks";
import type { Recipe, RecipeFacets, RecipeListResponse } from "@/types";

const PAGE_SIZE = 12;

export function HomeDiscover() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const recipeSectionRef = useRef<HTMLElement>(null);

  const search = searchParams.get("search") ?? "";
  const cuisine = searchParams.get("cuisine") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const mealType = searchParams.get("mealType") ?? "";
  const maxTime = searchParams.get("maxTime") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
  );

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

  const updateParams = useCallback(
    (updates: Record<string, string>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `/?${qs}` : "/", { scroll: false });
    },
    [router, searchParams],
  );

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
  }, [searchInput, search, updateParams]);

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
      router.push("/login");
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
        router.push("/login");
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
    router.replace("/", { scroll: false });
  };

  const sectionTitle =
    "text-center py-[60px] pb-[100px] uppercase text-2xl font-semibold text-primary after:content-[''] after:w-20 after:h-[5px] after:block after:mx-auto after:mt-2.5 after:bg-secondary after:rounded-lg";

  return (
    <>
      <section className="min-h-screen bg-primary text-white">
        <div className="mx-auto flex min-h-screen max-w-[1300px] flex-col items-center gap-10 px-5 py-12 lg:flex-row lg:py-0">
          <div className="flex-1">
            <span className="text-lg text-secondary">Explore. Cook. Enjoy.</span>
            <h2 className="font-miniver mt-2 text-5xl md:text-6xl">BiteBasket</h2>
            <h3 className="mt-3 text-2xl font-medium">Your Recipe Discovery Hub</h3>
            <p className="mt-4 max-w-xl text-white/85">
              Discover curated recipes from around the world. From quick weeknight
              dinners to weekend feasts, save favorites to your collection and share
              your own creations.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                className="rounded-full bg-secondary px-6 py-3 font-semibold text-primary transition hover:brightness-110"
                onClick={scrollToRecipes}
              >
                Explore Recipes
              </button>
              {user ? (
                <button
                  type="button"
                  className="rounded-full border-2 border-secondary px-6 py-3 font-semibold text-secondary transition hover:bg-secondary hover:text-primary"
                  onClick={() => router.push("/profile")}
                >
                  My Profile
                </button>
              ) : (
                <button
                  type="button"
                  className="rounded-full border-2 border-secondary px-6 py-3 font-semibold text-secondary transition hover:bg-secondary hover:text-primary"
                  onClick={() => router.push("/login")}
                >
                  Join Free
                </button>
              )}
            </div>
          </div>
          <div className="flex w-full max-w-lg flex-1 justify-center">
            <Image
              src="/burger-frenchfries.png"
              alt="Delicious food"
              width={500}
              height={500}
              className="h-auto w-full object-contain"
              priority
            />
          </div>
        </div>
      </section>

      <section ref={recipeSectionRef} id="recipes" className="bg-white pb-16">
        <h2 className={sectionTitle}>Our Recipes</h2>
        <p className="mx-auto mb-8 max-w-[1300px] px-5 text-center text-neutral-600">
          Search, filter, and find your next favorite meal.
        </p>
        <div className="mx-auto max-w-[1300px] px-5">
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
            <p className="text-center text-red-600">{error}</p>
          ) : recipes.length === 0 ? (
            <div className="py-16 text-center">
              <div className="text-5xl" aria-hidden="true">
                🔍
              </div>
              <p className="mt-4 text-xl font-semibold text-primary">
                No recipes match those filters
              </p>
              <p className="mt-2 text-neutral-600">
                Try a different search, cuisine, or clear the filters to see
                everything.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="mt-6 rounded-full bg-secondary px-6 py-3 font-semibold text-primary"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <ul
                className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
                  refreshing ? "opacity-60 transition-opacity" : ""
                }`}
              >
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
                <nav
                  className="mt-10 flex flex-wrap items-center justify-center gap-4"
                  aria-label="Recipe pages"
                >
                  <button
                    type="button"
                    className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary disabled:opacity-40"
                    onClick={() => goToPage(page - 1)}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-neutral-600">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary disabled:opacity-40"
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

      <section id="about" className="bg-[#faf4f5] py-16">
        <div className="mx-auto flex max-w-[1300px] flex-col items-center gap-10 px-5 lg:flex-row">
          <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-2xl shadow-lg">
            <Image
              src="https://cdn.dummyjson.com/recipe-images/22.webp"
              alt="About BiteBasket"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="flex-1">
            <h2 className={sectionTitle}>About Us</h2>
            <p className="text-neutral-700 leading-relaxed">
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
}