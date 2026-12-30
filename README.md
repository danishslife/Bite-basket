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

---

## 🛠️ Tech Stack

**Frontend**
- React 18 + TypeScript
- Vite
- React Router DOM v6
- Axios
- TailwindCSS + Custom CSS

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
| Vercel | `VITE_API_URL` | `https://bite-basket-production.up.railway.app/api` |

After pushing to `master`, trigger a **Vercel redeploy** if the live site still shows an old Home page (no search/filter bar). The API on Railway auto-deploys from the same repo when connected.

**Checks**

```bash
npm run test:api          # local API smoke (server must be running)
npm run build             # production client build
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

### Run client + server together (recommended)

After configuring `server/.env` and `client/.env` (see below):

```bash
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
npm run seed
```

### Setup the frontend

```bash
cd ../client
npm install
```

Create a `.env` file in the `client/` folder:
VITE_API_URL=http://localhost:5000/api

```bash
npm run dev
```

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
