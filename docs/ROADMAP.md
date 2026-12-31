# BiteBasket roadmap

**Next.js migration (frontend):** see **[NEXTJS_MIGRATION.md](./NEXTJS_MIGRATION.md)** — milestones M0–M8, auth/CORS notes, cutover checklist. Feature ranking for Phase 2 is in §9 of that doc; we will prioritize together **after** the Next cutover.

Work in two phases: **Fixes** (close gaps and inconsistencies) then **Features** (new product value). Implement in order below; check off in this file as each ships.

---

## Phase 1 — Fixes

### Fix 1 — In-app 404 page
**Problem:** Unknown routes (e.g. `/foo`) have no branded fallback; only Vercel/deep-link issues were addressed for `/recipes/:id`.

**Scope:**
- Add `NotFound` page matching site design (primary colors, link home, link to recipes section).
- Register React Router `path="*"` route.
- Optional: recipe detail already handles bad IDs; no change required there.

**Acceptance:**
- Visiting any non-matching path shows 404 UI with navigation back to `/` and `/#recipes`.
- Production build includes route in client bundle (SPA rewrite already in `client/vercel.json`).

**Files:** `client/src/pages/NotFound.tsx`, `client/src/App.tsx`, `client/src/index.css` (minimal).

---

### Fix 2 — Login “Forgot password?” dead affordance
**Problem:** Login shows “Forgot password?” with no route, API, or behavior.

**Scope (fix, not full reset flow):**
- Remove the non-functional control **or** replace with disabled text: “Password reset coming soon.”
- Chosen approach: **remove** until a real reset flow exists (no fake clicks).

**Acceptance:**
- Login form has no misleading interactive “forgot password” element.

**Files:** `client/src/pages/Login.tsx`.

---

### Fix 3 — README accuracy (Tailwind, deploy, checks)
**Problem:** README claims “TailwindCSS + Custom CSS” but UI is overwhelmingly custom CSS + inline auth styles; deploy note is outdated after production root/env fixes.

**Scope:**
- Describe styling honestly (custom CSS design system, Vite, minimal Tailwind in toolchain if unused).
- Update production deploy section: `client` root, `VITE_API_URL`, SPA `vercel.json`, production branch / redeploy after env changes.
- Keep env table aligned with Railway + Vercel.

**Acceptance:**
- New contributor is not misled about Tailwind or deploy steps.

**Files:** `README.md`.

---

### Fix 4 — CI: API smoke on pull requests
**Problem:** CI only builds the client; regressions in Express validators/routes are not caught.

**Scope:**
- Add job: MongoDB service container, `server` install, seed or minimal setup, start server in background, `npm run test:api` from repo root.
- Document required env in workflow (`JWT_SECRET`, `MONGO_URI` from service).

**Acceptance:**
- PRs to `master`/`main` run client build + API smoke without manual server.

**Files:** `.github/workflows/ci.yml`, optionally `package.json` scripts comment in README.

---

### Fix 5 — Ratings honesty (data model vs UI)
**Problem:** `rating` exists on recipes, sort “Highest rated” and detail stat imply user votes; only seed data may have non-zero ratings.

**Scope (fix tier — minimal real behavior):**
- Add per-user rating: `POST /api/recipes/:id/rate` body `{ rating: 1–5 }`, one rating per user per recipe (upsert), recompute recipe `rating` as average and `ratingCount`.
- Extend `Recipe` schema: `ratingCount` (optional, default 0).
- Detail page: stars to rate when logged in; show average + count; sort by rating uses real averages.
- Seed recipes keep existing `rating`; user-submitted start at 0 until rated.

**Acceptance:**
- Logged-in user can rate a recipe; average updates; guest sees average only.
- “Highest rated” sort orders by meaningful values.

**Files:** `server/models/Recipe.js`, `server/models/User.js` or embedded `RecipeRating` collection, `recipeController`, routes, validators, `RecipeDetail`/`RecipeDetailLayout`, types, smoke tests.

**Note:** If this grows too large, fallback fix is remove “Highest rated” sort and rating stat — prefer full fix above.

---

### Fix 6 — Profile & bookmark error surfacing
**Problem:** Profile bookmark toggle failures only hit `console.error`; delete uses `window.confirm` while rest of app is custom UI.

**Scope:**
- Show inline error message on bookmark remove failure (reuse `recipe_page_message--error`).
- Replace `window.confirm` on profile recipe delete with same pattern as recipe detail if one exists, or simple in-app confirm banner (minimal).

**Acceptance:**
- User sees feedback when bookmark API fails; delete still requires explicit confirmation without raw browser dialog on profile (match detail page behavior).

**Files:** `client/src/pages/Profile.tsx`, possibly shared small `ConfirmDialog` component.

---

### Fix 7 — Auth pages vs design system (consistency fix)
**Problem:** Login/Register use large inline `style` objects; rest of app uses `index.css` classes.

**Scope:**
- Extract shared `.auth_page`, `.auth_card`, `.auth_input`, `.auth_button` (or similar) into `index.css`.
- Refactor Login + Register to use classes; preserve current look.

**Acceptance:**
- No functional regression; visual parity ±small; reduced inline styles.

**Files:** `client/src/pages/Login.tsx`, `client/src/pages/Register.tsx`, `client/src/index.css`.

---

## Phase 2 — Features (after Phase 1 fixes **and** Next.js migration)

Discuss and prioritize before implementation (see also NEXTJS_MIGRATION.md §9). Candidates:

| Feature | Summary |
|--------|---------|
| Public author pages | `/users/:id`, recipes by author |
| Share + Open Graph | Per-recipe title/description/image for social previews |
| Image upload | Vercel Blob / Cloudinary instead of URL-only |
| Avatar on profile | Use `User.avatar` |
| Servings scaler | Adjust ingredient list by servings |
| Print recipe | `@media print` on detail |
| Password reset | Email + token flow |
| Grocery list | From selected ingredients |

---

## Implementation log

| # | Fix | Status | Commit |
|---|-----|--------|--------|
| 1 | In-app 404 | done | (local) |
| 2 | Forgot password UI | done | (local) |
| 3 | README | done | (local) |
| 4 | CI smoke | done | (local) |
| 5 | Ratings | done | (local) |
| 6 | Profile errors / confirm | done | (local) |
| 7 | Auth CSS | done | (local) |