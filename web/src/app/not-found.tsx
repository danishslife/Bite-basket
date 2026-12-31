"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function NotFound() {
  const router = useRouter();
  const pathname = usePathname();

  const goToRecipes = () => {
    if (pathname === "/") {
      document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    router.push("/");
    window.setTimeout(() => {
      document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };

  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <p className="text-6xl font-bold text-secondary" aria-hidden="true">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold text-primary">Page not found</h1>
      <p className="mt-3 text-neutral-600">
        We couldn&apos;t find that page. It may have moved or the link might be
        wrong.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="rounded-full bg-secondary px-6 py-3 font-semibold text-primary"
        >
          Back to home
        </Link>
        <button
          type="button"
          className="rounded-full border-2 border-primary px-6 py-3 font-semibold text-primary"
          onClick={goToRecipes}
        >
          Browse recipes
        </button>
      </div>
    </div>
  );
}