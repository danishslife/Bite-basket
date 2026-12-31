# BiteBasket 🍲

A full-stack recipe discovery and sharing platform where food lovers can explore, bookmark, and post their favorite recipes.

🌐 **Live Demo:** [bite-basket-iota.vercel.app](https://bite-basket-iota.vercel.app)

---

## ✨ Features

- 🔐 JWT authentication with secure httpOnly cookies
- 👤 User registration, login, and profile pages
- 🍽 Browse recipes with search, cuisine/difficulty/meal/time filters, sort, and pagination
- 🔖 Bookmark and save favorite recipes
- 📝 Post your own recipes with a full form
- 📖 Dedicated recipe pages with hero image, stats bar, and step-by-step directions
- ✏️ Edit and delete your own recipes from profile or recipe page
- 📱 Fully responsive with mobile hamburger menu
- ⚡ Smooth scroll navigation
- 🎨 Consistent design system across all pages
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
```

```bash
npm run dev
```

Opens [http://localhost:3000](http://localhost:3000). The API should run on port **5000** with CORS allowing `localhost:3000`.

Open `http://localhost:5173` in your browser.

### Recipe discovery API

```
GET /api/recipes?search=chicken&cuisine=Italian&difficulty=Easy&mealType=Dinner&maxTime=30&sort=newest&page=1&limit=12
GET /api/recipes/facets
```

`sort` can be `newest`, `relevant`, `rating`, or `quick`. The list response is `{ recipes, page, limit, total, totalPages }`.

---

## 📁 Project Structure
BiteBasket/
├── package.json            # Root scripts (npm run dev)
├── client/                 # React + TypeScript frontend
│   ├── src/
│   │   ├── api/            # Axios instance
│   │   ├── components/     # Navbar, RecipeCard, RecipeForm, …
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Home, RecipeDetail, EditRecipe, Profile, …
│   │   └── types/          # TypeScript interfaces
│   └── index.html
│
└── server/                 # Express backend
    ├── config/             # MongoDB connection
    ├── controllers/        # Route logic
    ├── middleware/         # Auth middleware
    ├── models/             # Mongoose schemas
    ├── routes/             # Express routers
    ├── utils/              # JWT token generator
    └── server.js

---

## 📝 What I Learned

- Building a full MERN stack application from scratch
- JWT authentication with httpOnly cookies and CORS configuration
- Designing and consuming a RESTful API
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
