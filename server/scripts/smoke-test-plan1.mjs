/**
 * Plan 1 API smoke test — run while server is on PORT from .env (default 5000).
 */
const API_ORIGIN =
  process.env.API_ORIGIN ||
  (process.env.API_BASE || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const BASE = process.env.API_BASE || `${API_ORIGIN}/api`;

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body, headers: res.headers };
}

let passed = 0;
let failed = 0;

function ok(name, cond) {
  if (cond) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failed++;
    console.error(`✗ ${name}`);
  }
}

const jar = { cookie: "" };

function storeCookies(res) {
  const raw = res.headers.get("set-cookie");
  if (raw) jar.cookie = raw.split(";")[0];
}

async function main() {
  const health = await fetch(`${API_ORIGIN}/`);
  ok("health route", health.status === 200);

  const list = await req("/recipes");
  ok(
    "GET /recipes paginated",
    list.status === 200 && Array.isArray(list.body?.recipes),
  );
  ok(
    "pagination meta",
    typeof list.body?.total === "number" &&
      typeof list.body?.page === "number" &&
      typeof list.body?.totalPages === "number",
  );
  const firstId = list.body?.recipes?.[0]?._id;

  const facets = await req("/recipes/facets");
  ok(
    "GET /recipes/facets",
    facets.status === 200 && Array.isArray(facets.body?.cuisines),
  );

  const paged = await req("/recipes?limit=5&page=1");
  ok(
    "limit honored",
    paged.status === 200 && paged.body?.recipes?.length <= 5,
  );

  const searched = await req("/recipes?search=chicken");
  ok("search query", searched.status === 200 && Array.isArray(searched.body?.recipes));

  const easy = await req("/recipes?difficulty=Easy");
  ok(
    "difficulty filter",
    easy.status === 200 &&
      (easy.body?.recipes ?? []).every((r) => r.difficulty === "Easy"),
  );

  const timed = await req("/recipes?maxTime=30");
  ok(
    "maxTime filter",
    timed.status === 200 &&
      (timed.body?.recipes ?? []).every(
        (r) => r.prepTimeMinutes + r.cookTimeMinutes <= 30,
      ),
  );

  const noAuthMe = await req("/recipes/user/me");
  ok("GET /recipes/user/me requires auth", noAuthMe.status === 401);

  if (firstId) {
    const one = await req(`/recipes/${firstId}`);
    ok("GET /recipes/:id", one.status === 200 && one.body._id === firstId);

    const bad = await req("/recipes/not-a-valid-id");
    ok("invalid id returns 400", bad.status === 400);
  }

  const badRegister = await req("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "x", email: "not-an-email", password: "short" }),
  });
  ok("invalid register returns 400", badRegister.status === 400);

  const email = `plan1test_${Date.now()}@test.local`;
  const reg = await req("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Plan1 Tester",
      email,
      password: "testpass123",
    }),
  });
  storeCookies(reg);
  ok("register", reg.status === 201);

  const meRecipes = await req("/recipes/user/me", {
    headers: { Cookie: jar.cookie },
  });
  ok("GET /recipes/user/me empty", meRecipes.status === 200 && meRecipes.body.length === 0);

  const created = await req("/recipes", {
    method: "POST",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({
      name: "Smoke Test Soup",
      cuisine: "Test",
      difficulty: "Easy",
      prepTimeMinutes: 5,
      cookTimeMinutes: 10,
      servings: 2,
      ingredients: ["water", "salt"],
      instructions: ["Boil", "Serve"],
      image: "",
    }),
  });
  ok("POST /recipes", created.status === 201);
  const recipeId = created.body?._id;

  const meAfter = await req("/recipes/user/me", {
    headers: { Cookie: jar.cookie },
  });
  ok(
    "my recipes lists created",
    meAfter.status === 200 && meAfter.body.some((r) => r._id === recipeId),
  );

  const updated = await req(`/recipes/${recipeId}`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ name: "Smoke Test Soup Updated" }),
  });
  ok("PUT /recipes/:id", updated.status === 200 && updated.body.name.includes("Updated"));

  const bookmark = await req(`/recipes/${recipeId}/bookmark`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
  });
  ok("bookmark", bookmark.status === 200);

  const noAuthRate = await req(`/recipes/${recipeId}/rate`, {
    method: "PUT",
    body: JSON.stringify({ rating: 5 }),
  });
  ok("rate requires auth", noAuthRate.status === 401);

  const rated = await req(`/recipes/${recipeId}/rate`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ rating: 5 }),
  });
  ok(
    "rate recipe",
    rated.status === 200 &&
      rated.body.userRating === 5 &&
      rated.body.ratingCount >= 1,
  );

  const profile = await req("/auth/profile", {
    headers: { Cookie: jar.cookie },
  });
  ok(
    "profile has bookmark",
    profile.status === 200 &&
      profile.body.bookmarks?.some((b) => b._id === recipeId || b === recipeId),
  );

  const deleted = await req(`/recipes/${recipeId}`, {
    method: "DELETE",
    headers: { Cookie: jar.cookie },
  });
  ok("DELETE /recipes/:id", deleted.status === 200);

  const gone = await req(`/recipes/${recipeId}`);
  ok("recipe gone after delete", gone.status === 404);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});