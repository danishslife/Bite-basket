# BiteBasket → Next.js migration roadmap

This document is the **source of truth** for moving the frontend from **Vite + React Router** (`client/`) to **Next.js (App Router)** without breaking auth, API integration, or Vercel/Railway production.

**Out of scope for this migration (unless explicitly chosen later):** rewriting the Express API, merging API into Next.js Route Handlers, or changing MongoDB hosting.

---

## 1. Goals and what Next.js actually improves

| Goal | How Next.js helps | Notes |
|------|-------------------|--------|
| **Discoverability in search (Google, etc.)** | Server-rendered HTML for `/`, `/recipes/[id]`; `metadata` / Open Graph | Today’s Vite SPA ships a shell; crawlers and link previews see little recipe content. |
| **Shareable recipe links** | Per-route `title`, `description`, `og:image` | Works with your existing Railway API data. |
| **Performance (including in Chrome)** | Streaming, automatic code splitting, `next/image` | Not Chrome-specific—all browsers benefit. |
| **Routing & hosting on Vercel** | File-based routes; no SPA `rewrites` hack | You already fixed `vercel.json`; Next makes deep links the default. |
| **Accessibility** | SSR gives content without waiting for JS; you still own semantics, labels, focus | **Chrome does not require Next.js.** A11y comes from HTML/CSS/ARIA; Next makes meaningful HTML easier on first paint. |

**Success criteria (migration done when):**

1. Production at `bite-basket-iota.vercel.app` runs **only** the Next.js app (Vite `client/` retired or archived).
2. All current routes behave the same or better (auth, bookmarks, CRUD, filters, pagination, ratings).
3. Recipe detail pages expose **correct `<title>` and social preview meta** from API data.
4. `npm run dev` at repo root starts **Next + Express** with cookies working on localhost.
5. CI builds Next.js; API smoke unchanged on `server/`.

---

## 2. Recommended architecture (minimize risk)

```
┌─────────────────────┐     HTTPS + cookies      ┌──────────────────────┐
│  Next.js (Vercel)   │ ───────────────────────► │ Express API (Railway) │
│  App Router         │   NEXT_PUBLIC_API_URL    │ /api/auth, /api/recipes│
└─────────────────────┘                         └──────────────────────┘
```

- **Keep Express on Railway** for the first migration. Reusing `server/` avoids doubling validation, auth, and Mongo logic.
- **Do not** move JWT cookies to the Next.js domain in v1 (that would require re-implementing auth or a BFF proxy). Keep `httpOnly` `jwt` cookie set by Express; browser sends it on `withCredentials` requests to Railway (already configured for production).

**Optional later:** Next.js Route Handlers as a same-origin BFF (`/api/...` on Vercel → proxy to Railway). Only consider if you need to hide the API URL or unify cookies on one domain.

---

## 3. Inventory: current frontend → Next.js mapping

| Vite route | Source today | Next.js App Router target |
|------------|--------------|---------------------------|
| `/` | `pages/Home.tsx` | `app/page.tsx` |
| `/recipes/:id` | `pages/RecipeDetail.tsx` | `app/recipes/[id]/page.tsx` |
| `/recipes/:id/edit` | `pages/EditRecipe.tsx` | `app/recipes/[id]/edit/page.tsx` |
| `/login` | `pages/Login.tsx` | `app/login/page.tsx` |
| `/register` | `pages/Register.tsx` | `app/register/page.tsx` |
| `/profile` | `pages/Profile.tsx` | `app/profile/page.tsx` |
| `/create-recipe` | `pages/CreateRecipe.tsx` | `app/create-recipe/page.tsx` |
| `*` | `pages/NotFound.tsx` | `app/not-found.tsx` |

**Shared UI to port (paths → `web/` or `client/` after rename):**

- `components/Navbar.tsx` (uses `createPortal` → **client component**)
- `components/RecipeCard.tsx`, `RecipeFilters.tsx`, `RecipeForm.tsx`, `RecipeDetailLayout.tsx`, `RecipeGridSkeleton.tsx`, `ConfirmDialog.tsx`, `ProtectedRoute.tsx`
- `context/AuthContext.tsx` → wrap in `app/providers.tsx` (**client**)
- `utils/*`, `types/index.ts`
- `index.css` → `app/globals.css`
- Static asset: `assets/burger-frenchfries.png` → `public/` or `app` imports

---

## 4. Hard problems (read before coding)

### 4.1 Auth + CORS + cookies

**Production today**

- Express sets `jwt` cookie (`secure`, `sameSite: 'none'` in production).
- CORS `origin` = `CLIENT_URL` (Vercel frontend), `credentials: true`.
- Axios `withCredentials: true` → `VITE_API_URL`.

**After Next.js**

| Environment | Change required |
|-------------|-----------------|
| **Production** | Set Railway `CLIENT_URL` to the **exact** Next production origin (same hostname if cutover is transparent). |
| **Local dev** | CORS today allows `http://localhost:5173` only. Must allow **`http://localhost:3000`** (Next default) in `server/server.js` when `NODE_ENV !== 'production'`. |
| **Env var** | Replace `VITE_API_URL` with `NEXT_PUBLIC_API_URL` (browser). Server Components use the same public URL or an internal `API_URL` if you add server-side fetch. |

**Pitfall:** Calling the Railway API from a **Next Server Component** without forwarding the user’s `Cookie` header will always look logged-out.  

**v1 strategy:**

- **Public pages** (`/`, `/recipes/[id]`): server `fetch` to API **without** auth is fine for listing and detail.
- **Auth-gated UI** (bookmark state, profile, forms): **client components** + existing `AuthContext` + axios/fetch with credentials (same as today).

**v2 (optional):** `cookies()` from `next/headers` forwarded on server fetch for personalized SSR.

### 4.2 Client-only APIs in current code

These **must** be `"use client"` (or children of one):

- `react-router-dom` → replaced by `next/link`, `useRouter`, `usePathname`, `useSearchParams`
- `AuthProvider` `useEffect` session check
- `Home.tsx` — filter state sync to URL, debounced search, `document.getElementById` smooth scroll
- `Navbar.tsx` — `createPortal`, `window` listeners
- `RecipeFilters.tsx` — dropdown menus, `document` listeners
- `RecipeForm.tsx`, login/register forms

### 4.3 Home page: filters in the URL

Today: `useSearchParams` (React Router).  

Next App Router: `app/page.tsx` can accept `searchParams` prop **on the server** for SSR of the first recipe page; interactive filter changes stay in a **client** child that calls `router.push(?…)` or `useRouter().replace`.

**Recommendation:** Split into:

- `app/page.tsx` — optional SSR initial fetch using `searchParams`
- `components/HomeDiscover.tsx` — `"use client"` — current `Home` logic

### 4.4 Images

External URLs: Unsplash, DummyJSON, user paste in forms. Configure `next.config.ts`:

```ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'images.unsplash.com' },
    { protocol: 'https', hostname: 'cdn.dummyjson.com' },
    // add others as needed
  ],
},
```

Use `next/image` where layout benefits; keep `<img>` only if you hit domain allowlist issues during migration (then tighten later).

### 4.5 Protected routes

Replace `ProtectedRoute` + React Router with one of:

| Approach | Pros | Cons |
|----------|------|------|
| **A. Client guard** (port `ProtectedRoute` to wrap page content) | Fastest; matches today | No real server-side protection of pages |
| **B. `middleware.ts` + cookie presence** | Blocks unauthenticated HTML shell | JWT in middleware is awkward; cookie presence ≠ validation |
| **C. Server layout checks profile** | Stronger | Must forward cookies to API |

**Migration default:** **A** for parity, then **C** for `/profile`, `/create-recipe`, `/recipes/[id]/edit` once cookie forwarding is tested.

---

## 5. Repository layout strategy

Two safe options—pick **one** at Milestone 0:

### Option A — Parallel folder (recommended)

```
BiteBasket/
  client/          # Vite (keep until cutover)
  web/             # NEW Next.js app
  server/          # unchanged
```

- Vercel preview project or branch deploys `web/` first.
- Cutover: point Vercel root to `web/`, delete or archive `client/`.

### Option B — In-place replace

- Rename `client/` → `client-vite-archive/`
- Create new `client/` as Next.js (keeps Vercel `rootDirectory: client`)

**Recommendation:** **Option A (`web/`)** so production Vite keeps working until a deliberate switch.

---

## 6. Milestones (implementation order)

### Milestone 0 — Decisions & branch (½ day)

- [ ] Choose folder: `web/` vs replace `client/`
- [ ] Branch: `feat/nextjs-migration`
- [ ] Next version: **15.x**, App Router, TypeScript, ESLint, **no** Tailwind unless you plan to adopt it (keep `globals.css` design system)
- [ ] Document env: `NEXT_PUBLIC_API_URL`, update `.env.example`

**Rollback:** no production change.

---

### Milestone 1 — Scaffold (½ day)

- [ ] `npx create-next-app@latest web` (or manual) with App Router, src dir optional
- [ ] Root `package.json` scripts: `dev:web`, `dev` = concurrently server + web
- [ ] Copy `globals.css` from `client/src/index.css`
- [ ] `app/layout.tsx`: fonts, Font Awesome link, metadata defaults, `<Providers>`
- [ ] Empty `app/page.tsx` placeholder

**Acceptance:** `npm run dev` opens Next on `:3000`; API on `:5000`.

---

### Milestone 2 — CORS & env (½ day)

- [ ] `server/server.js`: dev CORS allowlist `http://localhost:3000` and `http://localhost:5173` (during transition)
- [ ] `web/.env.local.example` with `NEXT_PUBLIC_API_URL=http://localhost:5000/api`
- [ ] `web/lib/api.ts`: axios instance (copy from `client/src/api/axios.ts`, env var name)

**Acceptance:** From Next dev, `GET` recipes (no auth) works in browser Network tab.

---

### Milestone 3 — Shell: layout, nav, static pages (1 day)

- [ ] Port `Navbar` → `"use client"`; replace `Link`/`useNavigate` with `next/link`, `useRouter`
- [ ] Port `Login`, `Register` (already class-based CSS)
- [ ] `app/not-found.tsx` from `NotFound.tsx`
- [ ] `Providers` + `AuthContext` wired in layout

**Acceptance:** Navigate all static routes; login/register call API and set session (manual test).

---

### Milestone 4 — Public discovery & recipe detail (1–2 days)

- [ ] Port `Home` as client `HomeDiscover` + server wrapper optional
- [ ] `app/recipes/[id]/page.tsx`:
  - Server: `generateMetadata` + fetch recipe for meta tags
  - Client child: bookmark, rate, owner actions
- [ ] Port `RecipeDetailLayout`, `RecipeCard`, filters, skeletons

**Acceptance:**

- `/recipes/[validId]` view-source shows recipe **name** in `<title>` (metadata).
- Filters/pagination still work; URL query sync preserved.

---

### Milestone 5 — Authenticated flows (1–2 days)

- [ ] `profile`, `create-recipe`, `recipes/[id]/edit`
- [ ] Port `RecipeForm`, `ConfirmDialog`, profile lists
- [ ] Client route protection (or middleware stub)

**Acceptance:** Full CRUD + bookmarks + ratings smoke-tested manually against local API.

---

### Milestone 6 — CI & Vercel (½ day)

- [ ] `.github/workflows/ci.yml`: build `web/` with `NEXT_PUBLIC_API_URL` (production API URL is fine for compile)
- [ ] New Vercel project settings **or** switch root: `web/`, framework Next.js
- [ ] Env on Vercel: `NEXT_PUBLIC_API_URL` (not `VITE_*`)
- [ ] Railway `CLIENT_URL` updated if preview URL changes during dual hosting

**Acceptance:** PR green; preview deployment loads home + recipe detail.

---

### Milestone 7 — Production cutover (½ day)

- [ ] Deploy Next to production alias `bite-basket-iota.vercel.app`
- [ ] Smoke: login, post recipe, deep link, rating, OG debugger on a recipe URL
- [ ] Remove `client/vercel.json` dependency; archive `client/`
- [ ] README: Next.js dev instructions, retire Vite sections

**Rollback plan:** Re-point Vercel root back to `client/` and restore previous production deployment in Vercel dashboard (keep last Vite deployment **ready** until Milestone 7 sign-off).

---

### Milestone 8 — Cleanup (½ day)

- [ ] Delete or move `client-vite-archive`
- [ ] Unify `docs/ROADMAP.md` Phase 2 features to target Next.js paths
- [ ] Remove unused Tailwind from old client if archived

---

## 7. Testing checklist (run every milestone)

**Local**

- [ ] Register → login → logout
- [ ] Browse with filters; pagination; sort by rating
- [ ] Open recipe from home; bookmark; rate
- [ ] Create / edit / delete own recipe
- [ ] Invalid recipe id → 404 UI; bogus path → `not-found`
- [ ] Mobile nav drawer

**Automated**

- [ ] `npm run test:api` (server unchanged; 23 tests)
- [ ] CI client build job (Next)

**Production (cutover)**

- [ ] Hard refresh on `/` and `/recipes/:id`
- [ ] Cross-origin cookie login
- [ ] [Facebook/Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) or similar on one recipe URL (og:title, og:image)

---

## 8. What we are **not** doing in the migration

To avoid scope creep:

- Rewriting Express in Next Route Handlers
- Switching auth to NextAuth unless explicitly planned
- Redesign / Tailwind rewrite
- New product features (author pages, uploads, etc.) — **after** cutover; see Phase 2 below

---

## 9. After migration — feature ranking (workshop with you)

We will rank these **together** before building Phase 2. Suggested scoring: **user value** (1–5), **effort** (1–5), **fits portfolio** (1–5).

| ID | Feature | One-line benefit |
|----|---------|------------------|
| F1 | **Open Graph + Twitter cards on all shareable routes** | Rich previews in Chrome, Slack, iMessage |
| F2 | **Public author pages** `/chefs/[id]` | Credit creators; more recipes per visit |
| F3 | **Password reset** | Real account recovery |
| F4 | **Image upload** (Vercel Blob / Cloudinary) | No brittle image URLs |
| F5 | **Profile avatar** | Trust + polish |
| F6 | **Servings scaler** on detail | Practical cooking UX |
| F7 | **Print stylesheet** | Kitchen-friendly |
| F8 | **Grocery list** from ingredients | Engagement |
| F9 | **Comments or short reviews** | Community (heavier) |
| F10 | **ISR / revalidate** for popular recipes | Speed + SEO at scale |

Next.js makes **F1, F2, F10** materially easier than Vite SPA.

---

## 10. Implementation log

| Milestone | Status | Date | Notes |
|-----------|--------|------|-------|
| M0 | done | 2026-12-31 | `web/` + branch `feat/nextjs-migration`, Tailwind v4 rewrite |
| M1 | done | 2026-12-31 | Next 15 scaffold |
| M2 | done | 2026-12-31 | CORS `:3000`, `NEXT_PUBLIC_API_URL` |
| M3 | done | 2026-12-31 | Nav, auth pages, providers |
| M4 | done | 2026-12-31 | Home discover, recipe detail + metadata/OG |
| M5 | done | 2026-12-31 | Profile, CRUD, ratings UI |
| M6 | done | 2026-12-31 | CI `build-web` job |
| M7 | done | 2026-12-31 | Vercel root `web`, `NEXT_PUBLIC_API_URL`, prod `75389c3` |
| M8 | pending | | Archive `client/` after cutover sign-off |

---

## 11. Quick reference: env vars after migration

| Where | Variable | Example |
|-------|----------|---------|
| Railway | `MONGO_URI`, `JWT_SECRET`, `NODE_ENV`, `CLIENT_URL` | `CLIENT_URL=https://bite-basket-iota.vercel.app` |
| Vercel (`web/`) | `NEXT_PUBLIC_API_URL` | `https://bite-basket-production.up.railway.app/api` |
| Local `web/.env.local` | `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` |

---

**Next step when you approve this roadmap:** start **Milestone 0–1** on branch `feat/nextjs-migration` (scaffold `web/` without touching production Vercel root).