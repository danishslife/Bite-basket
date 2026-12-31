"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  clearCheckedGrocery,
  clearGrocery,
  readGrocery,
  removeGroceryItem,
  subscribeGrocery,
  toggleGroceryItem,
  type GroceryItem,
} from "@/utils/grocery";

export function GroceryPage() {
  const [items, setItems] = useState<GroceryItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(readGrocery());
    sync();
    return subscribeGrocery(sync);
  }, []);

  const groups = useMemo(() => {
    const map = new Map<
      string,
      { recipeId: string; recipeName: string; items: typeof items }
    >();
    for (const item of items) {
      const group = map.get(item.recipeId);
      if (group) {
        group.items.push(item);
      } else {
        map.set(item.recipeId, {
          recipeId: item.recipeId,
          recipeName: item.recipeName,
          items: [item],
        });
      }
    }
    return [...map.values()];
  }, [items]);

  const remaining = items.filter((item) => !item.checked).length;
  const checked = items.length - remaining;

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
        Shopping
      </p>
      <h1 className="mt-1 text-3xl font-bold text-primary">Grocery list</h1>
      <p className="mt-2 text-neutral-600">
        Add ingredients from a recipe or{" "}
        <Link href="/plan" className="font-semibold text-secondary underline">
          this week&apos;s plan
        </Link>
        , then check them off as you shop. Saved on this device.
      </p>

      {items.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p className="text-sm text-neutral-600">
            {remaining} remaining
            {checked > 0 ? ` · ${checked} checked` : ""}
          </p>
          {checked > 0 && (
            <button
              type="button"
              className="text-sm font-semibold text-secondary hover:underline"
              onClick={clearCheckedGrocery}
            >
              Clear checked
            </button>
          )}
          <button
            type="button"
            className="text-sm font-semibold text-red-700 hover:underline"
            onClick={clearGrocery}
          >
            Clear all
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-neutral-300 p-8 text-center">
          <p className="text-neutral-700">Your list is empty.</p>
          <p className="mt-2 text-sm text-neutral-600">
            Plan this week and dump every ingredient here, or tick items on a
            recipe.
          </p>
          <Link
            href="/plan"
            className="mt-6 inline-block rounded-full bg-secondary px-6 py-3 font-semibold text-primary"
          >
            Plan this week
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {groups.map((group) => (
            <section
              key={group.recipeId}
              className="rounded-2xl border border-neutral-200 p-6"
            >
              <h2 className="mb-4 border-b-2 border-secondary pb-2 text-lg font-semibold text-primary">
                <Link
                  href={`/recipes/${group.recipeId}`}
                  className="hover:underline"
                >
                  {group.recipeName}
                </Link>
              </h2>
              <ul className="space-y-3">
                {group.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 text-neutral-800"
                  >
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-secondary"
                      checked={item.checked}
                      onChange={() => toggleGroceryItem(item.id)}
                      aria-label={item.text}
                    />
                    <span
                      className={`flex-1 ${item.checked ? "text-neutral-400 line-through" : ""}`}
                    >
                      {item.text}
                    </span>
                    <button
                      type="button"
                      className="text-sm font-semibold text-neutral-500 hover:text-red-700"
                      onClick={() => removeGroceryItem(item.id)}
                      aria-label={`Remove ${item.text}`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
