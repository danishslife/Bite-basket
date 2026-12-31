import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChefKitchen } from "@/components/pages/ChefKitchen";
import {
  fetchChef,
  fetchChefBookmarks,
  fetchChefRecipes,
} from "@/lib/api-server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; page?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const chef = await fetchChef(id);

  if (!chef) {
    return { title: "Cook not found" };
  }

  const posted = chef.recipeCount ?? 0;
  const saved = chef.bookmarkCount ?? 0;
  const description = `${posted} posted recipe${posted === 1 ? "" : "s"} · ${saved} saved`;

  return {
    title: `${chef.name}'s kitchen`,
    description,
    openGraph: {
      title: `${chef.name}'s kitchen`,
      description,
      type: "profile",
    },
  };
}

export default async function ChefPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const tab = query.tab === "saved" ? "saved" : "posted";
  const page = Number.parseInt(query.page ?? "1", 10);
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;

  const chef = await fetchChef(id);
  if (!chef) {
    notFound();
  }

  const list =
    tab === "saved"
      ? await fetchChefBookmarks(id, safePage)
      : await fetchChefRecipes(id, safePage);

  if (!list) {
    notFound();
  }

  return <ChefKitchen chef={chef} tab={tab} list={list} />;
}
