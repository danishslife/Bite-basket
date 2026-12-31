"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

function jumpToSection(id: "recipes" | "about") {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname !== "/") return;
    event.preventDefault();
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
}

export function SiteFooter() {
  const { user } = useAuth();

  return (
    <footer className="no-print bg-[#2a0e14] text-white print:hidden">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-[1300px] flex-col items-start justify-between gap-6 px-5 py-10 md:flex-row md:items-center">
          <div>
            <p className="font-miniver text-3xl text-secondary">Stay hungry</p>
            <p className="mt-2 max-w-md text-white/75">
              Save recipes, scale them for your table, and cook from a list that
              lives on your device.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <Link
                href="/create-recipe"
                className="rounded-full bg-secondary px-6 py-3 font-semibold text-primary transition hover:brightness-110"
              >
                Post a recipe
              </Link>
            ) : (
              <Link
                href="/register"
                className="rounded-full bg-secondary px-6 py-3 font-semibold text-primary transition hover:brightness-110"
              >
                Join free
              </Link>
            )}
            <Link
              href="/#recipes"
              onClick={jumpToSection("recipes")}
              className="rounded-full border-2 border-white/30 px-6 py-3 font-semibold text-white transition hover:border-secondary hover:text-secondary"
            >
              Browse recipes
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1300px] gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="text-xl font-semibold">
            BiteBasket
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/65">
            A community kitchen for discovering, saving, and sharing real home
            cooking.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-secondary">
            Explore
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            <li>
              <Link href="/" className="hover:text-secondary">
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/#recipes"
                onClick={jumpToSection("recipes")}
                className="hover:text-secondary"
              >
                Recipes
              </Link>
            </li>
            <li>
              <Link
                href="/#about"
                onClick={jumpToSection("about")}
                className="hover:text-secondary"
              >
                About
              </Link>
            </li>
            <li>
              <Link href="/plan" className="hover:text-secondary">
                This week
              </Link>
            </li>
            <li>
              <Link href="/grocery" className="hover:text-secondary">
                Grocery list
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-secondary">
            Kitchen
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            {user ? (
              <>
                <li>
                  <Link href="/profile" className="hover:text-secondary">
                    Your kitchen
                  </Link>
                </li>
                <li>
                  <Link href="/create-recipe" className="hover:text-secondary">
                    Create recipe
                  </Link>
                </li>
                <li>
                  <Link href="/settings" className="hover:text-secondary">
                    Settings
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link href="/login" className="hover:text-secondary">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-secondary">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-secondary">
            Cook with us
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            BiteBasket is built for home cooks: public kitchens, scaled
            ingredients, and a grocery list that goes to the store with you.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1300px] flex-col gap-2 px-5 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BiteBasket. Cook something good.</p>
          <p>Made for people who actually turn on the stove.</p>
        </div>
      </div>
    </footer>
  );
}
