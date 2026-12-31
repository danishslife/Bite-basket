export type GroceryItem = {
  id: string;
  text: string;
  recipeId: string;
  recipeName: string;
  checked: boolean;
  addedAt: number;
};

const KEY = "bitebasket.grocery.v1";
const CHANGE = "bitebasket:grocery";

let cacheRaw = "";
let cache: GroceryItem[] = [];

function parse(raw: string): GroceryItem[] {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.text === "string" &&
        typeof item.recipeId === "string",
    );
  } catch {
    return [];
  }
}

export function readGrocery(): GroceryItem[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEY) ?? "[]";
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  cache = parse(raw);
  return cache;
}

function writeGrocery(items: GroceryItem[]) {
  cache = items;
  cacheRaw = JSON.stringify(items);
  localStorage.setItem(KEY, cacheRaw);
  window.dispatchEvent(new Event(CHANGE));
}

export function subscribeGrocery(onStoreChange: () => void) {
  const onChange = () => onStoreChange();
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

export function addGroceryItems(
  entries: { text: string; recipeId: string; recipeName: string }[],
): number {
  const items = [...readGrocery()];
  let added = 0;
  for (const entry of entries) {
    const text = entry.text.trim();
    if (!text) continue;
    const duplicate = items.some(
      (item) =>
        item.recipeId === entry.recipeId &&
        item.text === text &&
        !item.checked,
    );
    if (duplicate) continue;
    items.unshift({
      id: crypto.randomUUID(),
      text,
      recipeId: entry.recipeId,
      recipeName: entry.recipeName,
      checked: false,
      addedAt: Date.now(),
    });
    added += 1;
  }
  if (added > 0) writeGrocery(items);
  return added;
}

export function toggleGroceryItem(id: string) {
  writeGrocery(
    readGrocery().map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item,
    ),
  );
}

export function removeGroceryItem(id: string) {
  writeGrocery(readGrocery().filter((item) => item.id !== id));
}

export function clearCheckedGrocery() {
  writeGrocery(readGrocery().filter((item) => !item.checked));
}

export function clearGrocery() {
  writeGrocery([]);
}
