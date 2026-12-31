import Link from "next/link";
import type { ChefRecipeList, PublicCook } from "@/types";
import { CookAvatar } from "@/components/CookAvatar";
import { KitchenTabs } from "@/components/KitchenTabs";
import { RecipeCard } from "@/components/RecipeCard";

type KitchenTab = "posted" | "saved";

type ChefKitchenProps = {
  chef: PublicCook;
  tab: KitchenTab;
  list: ChefRecipeList;
};

function kitchenHref(chefId: string, tab: KitchenTab, page = 1) {
  const params = new URLSearchParams();
  if (tab === "saved") params.set("tab", "saved");
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/chefs/${chefId}?${query}` : `/chefs/${chefId}`;
}

export function ChefKitchen({ chef, tab, list }: ChefKitchenProps) {
  const joined = chef.createdAt
    ? new Date(chef.createdAt).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;
  const emptyPosted = tab === "posted" && list.total === 0;
  const emptySaved = tab === "saved" && list.total === 0;

  return (
    <>
      <section className="bg-primary py-12 text-white">
        <div className="mx-auto flex max-w-[1300px] flex-col items-center gap-6 px-5 sm:flex-row">
          <CookAvatar name={chef.name} avatar={chef.avatar} />
          <div className="text-center sm:text-left">
            <p className="text-sm uppercase tracking-wide text-secondary">
              Public kitchen
            </p>
            <h1 className="mt-1 text-3xl font-bold">{chef.name}</h1>
            {joined && (
              <p className="mt-1 text-white/70">Cooking on BiteBasket since {joined}</p>
            )}
            <div className="mt-4 flex justify-center gap-8 sm:justify-start">
              <div>
                <p className="text-2xl font-bold text-secondary">{chef.recipeCount ?? 0}</p>
                <p className="text-sm text-white/70">Posted</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-secondary">
                  {chef.bookmarkCount ?? 0}
                </p>
                <p className="text-sm text-white/70">Saved</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-neutral-200 bg-white">
        <KitchenTabs
          postedHref={kitchenHref(chef._id, "posted")}
          savedHref={kitchenHref(chef._id, "saved")}
          tab={tab}
          postedCount={chef.recipeCount ?? 0}
          savedCount={chef.bookmarkCount ?? 0}
        />
      </div>

      <section className="mx-auto max-w-[1300px] px-5 py-12">
        <h2 className="sr-only">
          {tab === "posted" ? "Posted recipes" : "Saved recipes"}
        </h2>

        {emptyPosted && (
          <p className="py-16 text-center text-neutral-600">
            {chef.name} hasn&apos;t posted any recipes yet.
          </p>
        )}

        {emptySaved && (
          <p className="py-16 text-center text-neutral-600">
            {chef.name} hasn&apos;t saved any recipes yet.
          </p>
        )}

        {list.recipes.length > 0 && (
          <>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.recipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  showBookmark={false}
                  showAuthor={tab === "saved"}
                />
              ))}
            </ul>

            {list.totalPages > 1 && (
              <nav
                className="mt-10 flex flex-wrap items-center justify-center gap-4"
                aria-label="Kitchen pages"
              >
                {list.page > 1 ? (
                  <Link
                    href={kitchenHref(chef._id, tab, list.page - 1)}
                    className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary"
                  >
                    Previous
                  </Link>
                ) : (
                  <span className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary opacity-40">
                    Previous
                  </span>
                )}
                <p className="text-sm text-neutral-600">
                  Page {list.page} of {list.totalPages}
                </p>
                {list.page < list.totalPages ? (
                  <Link
                    href={kitchenHref(chef._id, tab, list.page + 1)}
                    className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary"
                  >
                    Next
                  </Link>
                ) : (
                  <span className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary opacity-40">
                    Next
                  </span>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
