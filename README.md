# BiteBasket 🍲

A full-stack recipe discovery and sharing platform where food lovers can explore, bookmark, and post their favorite recipes.

🌐 **Live Demo:** [bite-basket-iota.vercel.app](https://bite-basket-iota.vercel.app)

---

## ✨ Features

- 🔐 JWT authentication with secure httpOnly cookies
- 👤 Registration, login, profile, and **Settings** (name, password, avatar)
- 🍽 Browse recipes with search, cuisine/difficulty/meal/time filters, sort, and pagination
- 👨‍🍳 Public cook kitchens (`/chefs/[id]`) with Posted and Saved tabs
- 🔖 Bookmark recipes; saved lists are public on a cook’s kitchen
- 📝 Create and edit recipes, with **Cloudinary photo upload**
- 📖 Recipe pages with hero image, stats, scaled ingredients, directions, comments, and private notes
- ⚖️ Servings scaler that adjusts ingredient amounts on the detail page
- 🖨 Print-friendly recipe view (uses the servings you picked)
- 🍳 Cook mode: full-screen steps, large type, tap to next, screen stays awake
- ⏱ Step timers in cook mode (and on directions) — “Start 12 min timer” parsed from the step
- 🔗 Share a recipe (device share sheet or copy link)
- 📅 This week: 7-day board from saved recipes (drag or tap) that dumps ingredients into the grocery list
- 🛒 Grocery list from selected ingredients or the week plan (saved on this device)
- 💬 Comments on recipes (signed-in cooks; author or recipe owner can delete)
- 🗒️ Private recipe notes — “use less salt,” “kids liked this” — only you see them, and they stay the next time you cook
- ✏️ Edit and delete your own recipes from profile or the recipe page
- 📱 Responsive layout, hamburger nav, About section, and site footer
- 🛡 Input validation, rate limits on auth/writes, and safer recipe updates
- ⭐ Rate recipes (1–5 stars) when signed in; sort by highest rated
- 🧭 Branded in-app 404 page for unknown routes

---

## 🛠️ Tech Stack

**Frontend** ([`web/`](web/))
- Next.js 15 (App Router) + TypeScript
- React 19
- Tailwind CSS v4
- Axios (browser API calls with cookies)

**Legacy Vite client** ([`client/`](client/)) — kept for reference until production cutover completes.

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- cookie-parser

**Deployment**
- Frontend → [Vercel](https://bite-basket-iota.vercel.app)
- Backend → Railway (`https://bite-basket-production.up.railway.app/api`)
- Database → MongoDB Atlas

**Production env (required)**

| Where | Variable | Example |
| --- | --- | --- |
| Railway | `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` | `CLIENT_URL=https://bite-basket-iota.vercel.app` |
| Vercel (`web/`) | `NEXT_PUBLIC_API_URL` | `https://bite-basket-production.up.railway.app/api` |
| Vercel (`web/`) | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (public) |
| Vercel (`web/`) | `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | `bitebasket_recipes` |
| Vercel (`web/`) | `NEXT_PUBLIC_CLOUDINARY_AVATAR_PRESET` | `bitebasket_avatars` |
| Vercel (`web/`) | `NEXT_PUBLIC_SITE_URL` (optional) | `https://bite-basket-iota.vercel.app` |

**Vercel project settings (frontend)**

- Root directory: **`web`**
- Framework: Next.js (build automatically detected)
- Env: `NEXT_PUBLIC_API_URL` (required at build time for client bundle)
- No SPA `rewrites` needed — App Router handles `/recipes/[id]`
- After cutover, disable or archive deploys from `client/`

Railway auto-deploys the API from the same repo when connected.

**Roadmap:** [docs/ROADMAP.md](docs/ROADMAP.md) · Next migration: [docs/NEXTJS_MIGRATION.md](docs/NEXTJS_MIGRATION.md)

**Checks**

```bash
npm run test:api          # local API smoke (server must be running)
npm run build             # production Next.js build (web/)
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account

### Clone the repository

```bash
git clone https://github.com/danishslife/Bite-basket.git
cd Bite-basket
npm install
```

### Run Next.js + API together (recommended)

After configuring `server/.env` and `web/.env.local` (see below):

```bash
npm install
cd server && npm install && cd ../web && npm install && cd ..
npm run dev
```

### Setup the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` folder:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development

```bash
npm run dev
```

### Seed the database

```bash
npm run seed                 # DummyJSON catalog (BiteBasket demo user)
npm run seed:community       # 8 named cooks, 32 real-world recipes, ratings
```

Community seed is idempotent: it upserts cooks like Amara Okonkwo and Thao Nguyen and replaces only their recipes. It uses the same `MONGO_URI` as the API (Atlas), so local and production share the data.

### Setup the frontend (Next.js)

```bash
cd web
npm install
```

Create `web/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=bitebasket_recipes
NEXT_PUBLIC_CLOUDINARY_AVATAR_PRESET=bitebasket_avatars
```

```bash
npm run dev
```

Opens [http://localhost:3000](http://localhost:3000). The API should run on port **5000** with CORS allowing `localhost:3000`.

Unsigned Cloudinary presets used by the app: `bitebasket_recipes` (folder `bitebasket/recipes`) and `bitebasket_avatars` (folder `bitebasket/avatars`).

### Recipe and cook APIs

```
GET  /api/recipes?search=chicken&cuisine=Italian&difficulty=Easy&mealType=Dinner&maxTime=30&sort=newest&page=1&limit=12
GET  /api/recipes/facets
GET  /api/recipes/:id
GET  /api/chefs/:id
GET  /api/chefs/:id/recipes
GET  /api/chefs/:id/bookmarks
GET  /api/recipes/:id/comments
POST /api/recipes/:id/comments          # auth
PUT  /api/auth/profile                  # name, avatar, password
```

`sort` can be `newest`, `relevant`, `rating`, or `quick`. The list response is `{ recipes, page, limit, total, totalPages }`. Public chef payloads never include email.

---

## 📁 Project Structure

```
BiteBasket/
├── package.json            # Root scripts (npm run dev)
├── web/                    # Next.js 15 App Router frontend (production)
│   └── src/app/            # Home, recipes, chefs, grocery, settings, profile
├── client/                 # Legacy Vite SPA (reference only)
└── server/                 # Express API on Railway
    ├── controllers/        # Recipes, auth, chefs, comments
    ├── models/             # User, Recipe, RecipeRating, RecipeComment
    ├── routes/
    └── server.js
```

---

## 📝 What I Learned

- Building a full MERN stack application from scratch
- JWT authentication with httpOnly cookies and CORS configuration
- Next.js App Router alongside a long-lived Express API
- Cloudinary unsigned uploads for recipe photos and avatars
- Designing and consuming a RESTful API (public kitchens, comments, profile)
- Managing global state with React Context API
- TypeScript interfaces and type safety in React
- Deploying a full-stack app with separate frontend and backend services
- MongoDB data modeling with Mongoose and population
- Industry-standard folder structure and code organization

---

## 👨‍💻 Author

**Danish Abdullah**
- Portfolio: [danishabdullah.online](https://danishabdullah.online)
- GitHub: [@danishslife](https://github.com/danishslife)
